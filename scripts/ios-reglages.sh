#!/bin/bash
# Reglages propres a l'iPhone, appliques apres "npx cap add ios".
# Ne touche pas a l'ecran de l'appli (www/).
set -euo pipefail
PLIST="ios/App/App/Info.plist"
PB=/usr/libexec/PlistBuddy

setstr() { # cle valeur
  $PB -c "Delete :$1" "$PLIST" 2>/dev/null || true
  $PB -c "Add :$1 string $2" "$PLIST"
}

# 1. Pas de pubs sur iPhone : AdMob n'est pas compile (capacitor.config.json, ios.includePlugins).
#    Donc ni identifiant AdMob, ni liste SKAdNetwork, ni texte de suivi publicitaire (ATT).
for k in GADApplicationIdentifier NSUserTrackingUsageDescription SKAdNetworkItems; do $PB -c "Delete :$k" "$PLIST" 2>/dev/null || true; done

# 2. Textes des autorisations (obligatoires sur iPhone, sinon l'appli plante ou est refusee)
setstr NSLocationWhenInUseUsageDescription "يستخدم التطبيق موقعك لحساب أوقات الصلاة وتذكيرك قبل الأذان."

# 3. Chiffrement : seulement HTTPS standard (evite la question d'exportation a chaque envoi)
$PB -c "Delete :ITSAppUsesNonExemptEncryption" "$PLIST" 2>/dev/null || true
$PB -c "Add :ITSAppUsesNonExemptEncryption bool false" "$PLIST"
# iPhone seulement : pas d'orientations iPad
$PB -c "Delete :UISupportedInterfaceOrientations~ipad" "$PLIST" 2>/dev/null || true
# iPhone en vertical seulement : la page est dessinee pour 360 px de large, debout
$PB -c "Delete :UISupportedInterfaceOrientations" "$PLIST" 2>/dev/null || true
$PB -c "Add :UISupportedInterfaceOrientations array" "$PLIST"
$PB -c "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationPortrait" "$PLIST"
# Processeur exige : arm64 (armv7 du modele Capacitor = anciens iPhone 32 bits, que Xcode 26 ne vise plus)
$PB -c "Delete :UIRequiredDeviceCapabilities" "$PLIST" 2>/dev/null || true
$PB -c "Add :UIRequiredDeviceCapabilities array" "$PLIST"
$PB -c "Add :UIRequiredDeviceCapabilities:0 string arm64" "$PLIST"

# 4. Arabe : langue de developpement + affichage de droite a gauche
setstr CFBundleDevelopmentRegion ar

# 5. Firebase : GoogleService-Info.plist
#    Priorite : fichier du depot (ios-config/), puis secret GitHub, sinon fichier provisoire
#    (l'appli demarre, mais la connexion Google ne marche pas encore).
DEST="ios/App/App/GoogleService-Info.plist"
if [ -f ios-config/GoogleService-Info.plist ]; then
  cp ios-config/GoogleService-Info.plist "$DEST"; echo "Firebase : fichier du depot"
elif [ -n "${GOOGLE_SERVICE_INFO_PLIST:-}" ]; then
  printf '%s' "$GOOGLE_SERVICE_INFO_PLIST" > "$DEST"; echo "Firebase : secret GitHub"
else
  echo "Firebase : fichier PROVISOIRE (pas encore de GoogleService-Info.plist iOS)"
  cat > "$DEST" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>API_KEY</key><string>AIzaSyA00000000000000000000000000000000</string>
<key>GCM_SENDER_ID</key><string>000000000000</string>
<key>BUNDLE_ID</key><string>com.techniccompo.iqra</string>
<key>PROJECT_ID</key><string>iqra-provisoire</string>
<key>GOOGLE_APP_ID</key><string>1:000000000000:ios:0000000000000000000000</string>
<key>CLIENT_ID</key><string>000000000000-provisoire.apps.googleusercontent.com</string>
<key>REVERSED_CLIENT_ID</key><string>com.googleusercontent.apps.000000000000-provisoire</string>
<key>IS_ANALYTICS_ENABLED</key><false/>
</dict></plist>
P
fi

# Le fichier Firebase doit faire partie de l'appli (ressource du projet Xcode)
ruby -e '
require "xcodeproj"
p = Xcodeproj::Project.open("ios/App/App.xcodeproj")
t = p.targets.find { |x| x.name == "App" }
g = p.main_group["App"] || p.main_group
unless g.files.any? { |f| f.path == "GoogleService-Info.plist" }
  ref = g.new_reference("GoogleService-Info.plist")
  t.resources_build_phase.add_file_reference(ref)
  p.save
  puts "GoogleService-Info.plist ajoute au projet Xcode"
end
' || echo "ATTENTION : impossible d'ajouter GoogleService-Info.plist au projet (gem xcodeproj ?)"

# 6. Connexion Google : schema d'URL (REVERSED_CLIENT_ID)
REV=$($PB -c "Print :REVERSED_CLIENT_ID" "$DEST")
$PB -c "Delete :CFBundleURLTypes" "$PLIST" 2>/dev/null || true
$PB -c "Add :CFBundleURLTypes array" "$PLIST"
$PB -c "Add :CFBundleURLTypes:0 dict" "$PLIST"
$PB -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" "$PLIST"
$PB -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string $REV" "$PLIST"

# 7. Ecran de demarrage : l'appli le ferme elle-meme des que l'accueil est pret (www/index.html) ;
#    la duree native passe a 3 s et ne sert plus que de securite. Seule la copie iOS est modifiee.
node -e '
const f="ios/App/App/capacitor.config.json", fs=require("fs");
const c=JSON.parse(fs.readFileSync(f,"utf8"));
c.plugins=c.plugins||{}; c.plugins.SplashScreen=Object.assign({}, c.plugins.SplashScreen, {launchShowDuration:3000, launchAutoHide:true, launchFadeOutDuration:250});
c.plugins.FirebaseAuthentication=Object.assign({}, c.plugins.FirebaseAuthentication, {providers:["google.com","apple.com"]});
fs.writeFileSync(f, JSON.stringify(c,null,2));
console.log("iOS :", JSON.stringify(c.plugins.SplashScreen), JSON.stringify(c.plugins.FirebaseAuthentication));
'

# 8. Icone et ecran de demarrage Iqra (seulement quand les fichiers valides sont dans ios-assets/)
#    AppIcon-1024.png : 1024 x 1024, sans transparence ; splash-2732.png : 2732 x 2732, fond #0D1F18
XC="ios/App/App/Assets.xcassets"
if [ -f ios-assets/AppIcon-1024.png ]; then
  ICDIR="$XC/AppIcon.appiconset"
  rm -f "$ICDIR"/*.png
  cp ios-assets/AppIcon-1024.png "$ICDIR/AppIcon-1024.png"
  cat > "$ICDIR/Contents.json" <<'J'
{ "images" : [ { "filename" : "AppIcon-1024.png", "idiom" : "universal", "platform" : "ios", "size" : "1024x1024" } ],
  "info" : { "author" : "xcode", "version" : 1 } }
J
  echo "Icone Iqra installee"
else
  echo "Icone : celle de Capacitor (ios-assets/AppIcon-1024.png absent)"
fi
if [ -f ios-assets/splash-2732.png ]; then
  for f in "$XC"/Splash.imageset/*.png; do cp ios-assets/splash-2732.png "$f"; done
  echo "Ecran de demarrage Iqra installe"
else
  echo "Ecran de demarrage : celui de Capacitor (ios-assets/splash-2732.png absent)"
fi

# 9. Projet Xcode : iPhone seulement, droit « Se connecter avec Apple », manifeste de confidentialite
cp ios-config/App.entitlements ios/App/App/App.entitlements
cp ios-config/PrivacyInfo.xcprivacy ios/App/App/PrivacyInfo.xcprivacy
ruby -e '
require "xcodeproj"
p = Xcodeproj::Project.open("ios/App/App.xcodeproj")
t = p.targets.find { |x| x.name == "App" }
g = p.main_group["App"] || p.main_group
unless g.files.any? { |f| f.path == "PrivacyInfo.xcprivacy" }
  t.resources_build_phase.add_file_reference(g.new_reference("PrivacyInfo.xcprivacy"))
end
g.new_reference("App.entitlements") unless g.files.any? { |f| f.path == "App.entitlements" }
t.build_configurations.each do |c|
  c.build_settings["TARGETED_DEVICE_FAMILY"] = "1"
  c.build_settings["CODE_SIGN_ENTITLEMENTS"] = "App/App.entitlements"
end
p.save
puts "Projet Xcode : iPhone seulement, entitlements et PrivacyInfo ajoutes"
'
plutil -lint ios/App/App/PrivacyInfo.xcprivacy ios/App/App/App.entitlements

# 10. Version identique a Android
setstr CFBundleShortVersionString 2.7.0
# Numero de compilation : 45 comme Android, ou celui choisi au lancement de l'envoi TestFlight
setstr CFBundleVersion "${IOS_BUILD_NUMBER:-45}"

plutil -lint "$PLIST"
echo "--- Info.plist ---"; plutil -p "$PLIST" | grep -vE 'skadnetwork' | head -80
