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

# 1. AdMob : identifiant d'appli iOS.
#    Tant que l'appli iOS n'existe pas dans AdMob, on met l'identifiant de TEST de Google.
ADMOB_IOS_APP_ID="${ADMOB_IOS_APP_ID:-ca-app-pub-3940256099942544~1458002511}"
setstr GADApplicationIdentifier "$ADMOB_IOS_APP_ID"

# 2. Textes des autorisations (obligatoires sur iPhone, sinon l'appli plante ou est refusee)
setstr NSLocationWhenInUseUsageDescription "يستخدم التطبيق موقعك لحساب أوقات الصلاة وتذكيرك قبل الأذان."
setstr NSUserTrackingUsageDescription "يُستخدم هذا المعرّف لعرض إعلانات أكثر ملاءمة لك، ويساعدنا على إبقاء التطبيق مجانيًا."

# 3. Reseaux publicitaires (SKAdNetwork) recommandes par Google
$PB -c "Delete :SKAdNetworkItems" "$PLIST" 2>/dev/null || true
$PB -c "Add :SKAdNetworkItems array" "$PLIST"
i=0
for id in cstr6suwn9 4fzdc2evr5 2fnua5tdw4 ydx93a7ass p78axxw29g v72qych5uu ludvb6z3bs cp8zw746q7 3sh42y64q3 c6k4g5qg8m s39g8k73mm 3qy4746246 hs6bdukanm mlmmfzh3r3 v4nxqhlyqp wzmmz9fp6w su67r6k2v3 yclnxrl5pm 7ug5zh24hu gta9lk7p23 vutu7akeur y5ghdn5j9k v9wttpbfk9 n38lu8286q 47vhws6wlr kbd757ywx3 9t245vhmpl a2p9lx4jpn 22mmun2rn5 44jx6755aq k674qkevps 4468km3ulz 2u9pt9hc89 8s468mfl3y klf5c3l5u5 ppxm28t8ap kbmxgpxpgc uw77j35x4d 578prtvx9j 4dzt52r2t5 tl55sbb4fm c3frkrj4fj e5fvkxwrpn 8c4e2ghe7u 3rd42ekr43 97r2b46745 3qcr597p9d; do
  $PB -c "Add :SKAdNetworkItems:$i dict" "$PLIST"
  $PB -c "Add :SKAdNetworkItems:$i:SKAdNetworkIdentifier string ${id}.skadnetwork" "$PLIST"
  i=$((i+1))
done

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
fs.writeFileSync(f, JSON.stringify(c,null,2));
console.log("SplashScreen iOS :", JSON.stringify(c.plugins.SplashScreen));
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

# 9. Version identique a Android
setstr CFBundleShortVersionString 2.7.0
setstr CFBundleVersion 45

plutil -lint "$PLIST"
echo "--- Info.plist ---"; plutil -p "$PLIST" | grep -vE 'skadnetwork' | head -80
