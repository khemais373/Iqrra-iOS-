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
# Le simulateur prend le fuseau horaire du Mac de test : on le met a l heure de Tunis
sudo systemsetup -settimezone Africa/Tunis >/dev/null 2>&1 || sudo ln -sf /usr/share/zoneinfo/Africa/Tunis /etc/localtime || true
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b

# Position : Tunis (pour les horaires de priere), autorisations accordees d'avance
xcrun simctl location "$UDID" set 36.8065,10.1815 || true
xcrun simctl install "$UDID" "$APP"
xcrun simctl privacy "$UDID" grant location "$BUNDLE" || true
# Journal systeme de l'appli (console JavaScript comprise)
xcrun simctl spawn "$UDID" log stream --level debug --style compact \
  --predicate 'process == "App"' > "$OUT/journal-systeme.txt" 2>&1 &
LOGPID=$!
xcrun simctl launch --console-pty --terminate-running-process "$UDID" "$BUNDLE" > "$OUT/console-appli.txt" 2>&1 &
LAUNCHPID=$!
# Video de l'ecran une fois l'appli lancee (la lancer avant bloquait le demarrage de l'appli)
for i in $(seq 1 30); do grep -q "$BUNDLE: " "$OUT/console-appli.txt" 2>/dev/null && break; sleep 1; done
echo "appli lancee apres ${i}s"
xcrun simctl io "$UDID" recordVideo --codec=h264 --force "$OUT/video-iqra.mp4" > "$OUT/video.log" 2>&1 &
VIDPID=$!

for t in 5 15 30 45 60 75 90 120; do
  sleep $(( t - ${prev:-0} )); prev=$t
  xcrun simctl io "$UDID" screenshot "$OUT/capture-${t}s.png" >/dev/null 2>&1 && echo "capture a ${t}s"
  grep -q 'TEST-IQRA-FIN' "$OUT/console-appli.txt" 2>/dev/null && break
done
# Laisser le temps a l'ecran du quiz de s'afficher, puis capture finale
sleep 5; xcrun simctl io "$UDID" screenshot "$OUT/capture-fin.png" >/dev/null 2>&1
# Arreter la video proprement (SIGINT pour finaliser le fichier)
sleep 10; kill -INT $VIDPID 2>/dev/null || true
for i in 1 2 3 4 5 6 7 8 9 10; do kill -0 $VIDPID 2>/dev/null || break; sleep 1; done
ls -la "$OUT/video-iqra.mp4" 2>/dev/null || cat "$OUT/video.log"
# Video plus legere pour la regarder sur un telephone
if [ -f "$OUT/video-iqra.mp4" ] && command -v ffmpeg >/dev/null; then
  ffmpeg -v error -y -i "$OUT/video-iqra.mp4" -vf "scale=590:-2,fps=30" -c:v libx264 -crf 28 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$OUT/video-legere.mp4" \
    && mv "$OUT/video-legere.mp4" "$OUT/video-iqra.mp4" && ls -la "$OUT/video-iqra.mp4"
elif [ -f "$OUT/video-iqra.mp4" ] && command -v avconvert >/dev/null; then
  # Outil video fourni avec macOS
  avconvert --preset Preset960x540 --source "$OUT/video-iqra.mp4" --output "$OUT/video-legere.mp4" --replace >/dev/null 2>&1 \
    && mv "$OUT/video-legere.mp4" "$OUT/video-iqra.mp4" || true
  ls -la "$OUT/video-iqra.mp4"
fi

ALIVE=0
kill -0 $LAUNCHPID 2>/dev/null && ALIVE=1
grep -qE "terminating due to|Fatal error|EXC_BAD" "$OUT/console-appli.txt" && ALIVE=0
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
if not res:
    part=[]
    for l in open(os.path.join(out,'console-appli.txt'),errors='replace'):
        m=re.search(r'\[TEST-IQRA\] (\{.*\})',l)
        if m:
            try: part.append(json.loads(m.group(1)))
            except Exception: pass
    if part: res={'total':len(part),'reussis':sum(1 for r in part if r.get('ok') is True),'duree_s':0,'resultats':part,'incomplet':True}
lines=['## Auto-test Iqra sur simulateur iPhone','']
if not res: lines.append('Les tests ne se sont pas termines (voir console-appli.txt).')
else:
    if res.get('incomplet'): lines.append('Tests interrompus avant la fin, resultats partiels :')
    lines.append(f"**{res['reussis']} / {res['total']} reussis**, {res.get('a_verifier_sur_iphone', sum(1 for r in res['resultats'] if r.get('ok') is None))} a verifier sur iPhone")
    lines += ['','| Fonction | Resultat | Detail |','|---|---|---|']
    for r in res['resultats']:
        lines.append(f"| {r['nom']} | {'OK' if r['ok'] is True else ('A VERIFIER SUR IPHONE' if r['ok'] is None else 'A CORRIGER')} | {r['detail'].replace('|','/')} |")
txt='\n'.join(lines); print(txt)
open(os.path.join(out,'resultats.md'),'w').write(txt)
s=os.environ.get('GITHUB_STEP_SUMMARY')
if s: open(s,'a').write(txt+'\n')
PY

echo "=== Console de l'appli (fin) ==="; tail -40 "$OUT/console-appli.txt"
if [ "$ALIVE" = 1 ]; then echo "RESULTAT : l'appli tourne toujours"; else echo "RESULTAT : l'appli s'est arretee (plantage ?)"; exit 1; fi
