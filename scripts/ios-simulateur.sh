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

for t in 5 15 30 60 90 120; do
  sleep $(( t - ${prev:-0} )); prev=$t
  xcrun simctl io "$UDID" screenshot "$OUT/capture-${t}s.png" >/dev/null 2>&1 && echo "capture a ${t}s"
  grep -q 'TEST-IQRA-FIN' "$OUT/console-appli.txt" 2>/dev/null && [ $t -ge 30 ] && break
done
# Laisser le temps a l'ecran du quiz de s'afficher, puis capture finale
sleep 5; xcrun simctl io "$UDID" screenshot "$OUT/capture-fin.png" >/dev/null 2>&1

ALIVE=0
xcrun simctl spawn "$UDID" launchctl list | grep -q "UIKitApplication:$BUNDLE" && ALIVE=1
DATA=$(xcrun simctl get_app_container "$UDID" "$BUNDLE" data 2>/dev/null || true)
[ -n "$DATA" ] && cp "$DATA/Documents/test-iqra.json" "$OUT/" 2>/dev/null || true
kill $LOGPID $LAUNCHPID 2>/dev/null || true
find ~/Library/Logs/DiagnosticReports -name 'App*' -newer "$APP" -exec cp {} "$OUT/" \; 2>/dev/null || true

grep -E 'TEST-IQRA|\[AdMob\]|\[error\]|ERROR MESSAGE' "$OUT/console-appli.txt" > "$OUT/tests.txt" 2>/dev/null || true
python3 - "$OUT" <<'PY'
import json,sys,os,re
out=sys.argv[1]; res=None
f=os.path.join(out,'test-iqra.json')
if os.path.exists(f): res=json.load(open(f))
else:
    for l in open(os.path.join(out,'console-appli.txt'),errors='replace'):
        m=re.search(r'\[TEST-IQRA-FIN\] (\{.*\})',l)
        if m: res=json.loads(m.group(1))
lines=['## Auto-test Iqra sur simulateur iPhone','']
if not res: lines.append('Les tests ne se sont pas termines (voir console-appli.txt).')
else:
    lines.append(f"**{res['reussis']} / {res['total']} reussis** en {res['duree_s']} s")
    lines += ['','| Fonction | Resultat | Detail |','|---|---|---|']
    for r in res['resultats']:
        lines.append(f"| {r['nom']} | {'OK' if r['ok'] else 'A CORRIGER'} | {r['detail'].replace('|','/')} |")
txt='\n'.join(lines); print(txt)
open(os.path.join(out,'resultats.md'),'w').write(txt)
s=os.environ.get('GITHUB_STEP_SUMMARY')
if s: open(s,'a').write(txt+'\n')
PY

echo "=== Console de l'appli (fin) ==="; tail -40 "$OUT/console-appli.txt"
if [ "$ALIVE" = 1 ]; then echo "RESULTAT : l'appli tourne toujours"; else echo "RESULTAT : l'appli s'est arretee (plantage ?)"; exit 1; fi
