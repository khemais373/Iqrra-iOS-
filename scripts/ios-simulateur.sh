#!/bin/bash
# Lance Iqra sur un simulateur iPhone, fait des captures et garde le journal.
# Usage : ios-simulateur.sh <dossier DerivedData> <dossier de sortie>
set -uo pipefail
DD="$1"; OUT="$2"; mkdir -p "$OUT"
BUNDLE=com.techniccompo.iqra
APP=$(find "$DD/Build/Products" -maxdepth 2 -name 'App.app' -path '*iphonesimulator*' | head -1)
[ -d "$APP" ] || { echo "ERREUR : App.app introuvable"; exit 1; }
echo "Appli : $APP"

# Premier iPhone disponible (iOS le plus recent)
UDID=$(xcrun simctl list devices available -j | python3 -c '
import json,sys,re
d=json.load(sys.stdin)["devices"]
rts=sorted([k for k in d if "iOS" in k], key=lambda k:[int(x) for x in re.findall(r"\d+",k)])
for rt in reversed(rts):
    for dev in d[rt]:
        if dev["name"].startswith("iPhone") and "Pro Max" not in dev["name"]:
            print(dev["udid"]); sys.exit()
')
[ -n "$UDID" ] || { echo "ERREUR : aucun simulateur iPhone"; exit 1; }
xcrun simctl list devices | grep "$UDID" | tee "$OUT/simulateur.txt"
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b

# Position : Tunis (pour les horaires de priere), autorisations accordees d'avance
xcrun simctl location "$UDID" set 36.8065,10.1815 || true
xcrun simctl privacy "$UDID" grant location "$BUNDLE" 2>/dev/null || true
xcrun simctl privacy "$UDID" grant location-always "$BUNDLE" 2>/dev/null || true

xcrun simctl install "$UDID" "$APP"
# Journal systeme de l'appli (console JavaScript comprise)
xcrun simctl spawn "$UDID" log stream --level debug --style compact \
  --predicate 'process == "App"' > "$OUT/journal-systeme.txt" 2>&1 &
LOGPID=$!
xcrun simctl launch --console-pty --terminate-running-process "$UDID" "$BUNDLE" > "$OUT/console-appli.txt" 2>&1 &
LAUNCHPID=$!

for t in 5 15 30 45; do
  sleep $(( t - ${prev:-0} )); prev=$t
  xcrun simctl io "$UDID" screenshot "$OUT/capture-${t}s.png" >/dev/null 2>&1 && echo "capture a ${t}s"
done

ALIVE=0
xcrun simctl spawn "$UDID" launchctl list | grep -q "UIKitApplication:$BUNDLE" && ALIVE=1
kill $LOGPID $LAUNCHPID 2>/dev/null || true
# Rapports de plantage eventuels
find ~/Library/Logs/DiagnosticReports -name 'App*' -newer "$APP" -exec cp {} "$OUT/" \; 2>/dev/null || true

echo "=== Console de l'appli (fin) ==="; tail -60 "$OUT/console-appli.txt"
if [ "$ALIVE" = 1 ]; then echo "RESULTAT : l'appli tourne toujours apres 45 s"; else echo "RESULTAT : l'appli s'est arretee (plantage ?)"; exit 1; fi
