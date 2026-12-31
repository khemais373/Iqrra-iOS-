#!/bin/bash
# Phase 2 : controle de conformite Apple de l'appli compilee (App.app du simulateur).
# Usage : ios-conformite.sh <dossier DerivedData> <dossier de sortie>
# Ecrit <sortie>/conformite.md. Ne fait jamais echouer la compilation : le resultat se lit dans le fichier.
set -uo pipefail
DD="$1"; OUT="$2"; mkdir -p "$OUT"
APP=$(find "$DD/Build/Products" -maxdepth 2 -name 'App.app' -path '*iphonesimulator*' | head -1)
R="$OUT/conformite.md"; ok=0; ko=0; LIGNES=""
ligne(){ # $1 = OK ou ECHEC, $2 = controle, $3 = detail
  if [ "$1" = OK ]; then ok=$((ok+1)); else ko=$((ko+1)); fi
  LIGNES="${LIGNES}| $2 | $1 | $3 |"$'\n'; }
[ -d "$APP" ] || { echo "## Conformite Apple (phase 2)"$'\n\n'"**App.app introuvable**" > "$R"; exit 0; }
P="$APP/Info.plist"; PB=/usr/libexec/PlistBuddy
val(){ $PB -c "Print :$1" "$P" 2>/dev/null; }
absent(){ if val "$1" >/dev/null; then ligne ECHEC "Info.plist sans $1" "present"; else ligne OK "Info.plist sans $1" "absent"; fi; }

v=$(val ITSAppUsesNonExemptEncryption); [ "$v" = false ] && ligne OK "Chiffrement declare (ITSAppUsesNonExemptEncryption)" "false" || ligne ECHEC "Chiffrement declare (ITSAppUsesNonExemptEncryption)" "${v:-absent}"
absent GADApplicationIdentifier; absent NSUserTrackingUsageDescription; absent SKAdNetworkItems
v=$(val NSLocationWhenInUseUsageDescription); [ -n "$v" ] && ligne OK "Texte d'autorisation de la position" "$v" || ligne ECHEC "Texte d'autorisation de la position" "absent"
v=$(val UIRequiredDeviceCapabilities | tr -d ' \n{}' | sed 's/Array//'); [ "$v" = arm64 ] && ligne OK "Processeur exige" "arm64" || ligne ECHEC "Processeur exige" "${v:-absent}"
v=$(val UISupportedInterfaceOrientations | tr -d ' \n{}' | sed 's/Array//'); [ "$v" = UIInterfaceOrientationPortrait ] && ligne OK "Orientation" "vertical seulement" || ligne ECHEC "Orientation" "${v:-absent}"
v=$(val UIDeviceFamily | tr -d ' \n{}' | sed 's/Array//'); [ "$v" = 1 ] && ligne OK "Appareils" "iPhone seulement" || ligne ECHEC "Appareils" "${v:-absent}"
v=$(val CFBundleShortVersionString); b=$(val CFBundleVersion); ligne OK "Version" "$v ($b)"
x=$(val DTXcode); s=$(val DTSDKName); sv=$(val DTPlatformVersion)
[ "${sv%%.*}" -ge 26 ] 2>/dev/null && ligne OK "SDK iOS (exigence Apple : 26 depuis avril 2026)" "$s, Xcode $x" || ligne ECHEC "SDK iOS (exigence Apple : 26 depuis avril 2026)" "$s, Xcode $x"

PI="$APP/PrivacyInfo.xcprivacy"
if [ -f "$PI" ] && plutil -lint "$PI" >/dev/null; then
  d=$(python3 -c 'import plistlib,sys;x=plistlib.load(open(sys.argv[1],"rb"));print("suivi = %s, %d types de donnees, %d raisons d API"%(x.get("NSPrivacyTracking"),len(x.get("NSPrivacyCollectedDataTypes",[])),len(x.get("NSPrivacyAccessedAPITypes",[]))))' "$PI")
  ligne OK "Manifeste de confidentialite dans l'appli" "$d"
else ligne ECHEC "Manifeste de confidentialite dans l'appli" "absent ou invalide"; fi

ads=$(find "$APP" -iname '*GoogleMobileAds*' -o -iname '*AdMob*' 2>/dev/null | head -3)
cls=$(python3 -c 'import json,sys;print(" ".join(json.load(open(sys.argv[1])).get("packageClassList",[])))' "$APP/capacitor.config.json" 2>/dev/null)
if [ -z "$ads" ] && ! echo "$cls" | grep -qi admob; then ligne OK "AdMob absent de l'appli" "aucun fichier ni module AdMob"; else ligne ECHEC "AdMob absent de l'appli" "${ads:-module $cls}"; fi
pr=$(python3 -c 'import json,sys;print(",".join(json.load(open(sys.argv[1]))["plugins"]["FirebaseAuthentication"]["providers"]))' "$APP/capacitor.config.json" 2>/dev/null)
echo "$pr" | grep -q apple.com && ligne OK "Fournisseur Apple active (copie iOS)" "$pr" || ligne ECHEC "Fournisseur Apple active (copie iOS)" "${pr:-absent}"

E=ios/App/App/App.entitlements
if grep -q com.apple.developer.applesignin "$E" 2>/dev/null && grep -q 'CODE_SIGN_ENTITLEMENTS = App/App.entitlements' ios/App/App.xcodeproj/project.pbxproj; then
  ligne OK "Droit Sign in with Apple (projet Xcode)" "App.entitlements relie a la cible"
else ligne ECHEC "Droit Sign in with Apple (projet Xcode)" "manquant"; fi

H="$APP/public/index.html"
for f in loginWithApple revokeAppleToken deleteMyAccount; do
  grep -q "function $f" "$H" && ligne OK "Code present : $f" "oui" || ligne ECHEC "Code present : $f" "absent"; done

sec=$(grep -rIl -E 'BEGIN (EC |RSA )?PRIVATE KEY' "$APP" . --exclude-dir=node_modules --exclude-dir=.git 2>/dev/null | head -3)
p8=$(find "$APP" . -path ./node_modules -prune -o \( -name '*.p8' -o -name '*.p12' -o -name '*.mobileprovision' \) -print 2>/dev/null | head -3)
[ -z "$sec$p8" ] && ligne OK "Aucune cle ni certificat dans le depot ou l'appli" "rien trouve" || ligne ECHEC "Aucune cle ni certificat dans le depot ou l'appli" "$sec $p8"

{ echo "## Conformite Apple de l'appli compilee (phase 2)"; echo
  echo "**$ok / $((ok+ko)) controles reussis**"; echo
  echo "| Controle | Resultat | Detail |"; echo "|---|---|---|"; printf '%s' "$LIGNES"; } > "$R"
cat "$R"
