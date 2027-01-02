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
# Captures App Store (IQRA_STORE=1) : iPhone Pro Max, ecran de 6,9 pouces (1320 x 2868)
UDID=$(xcrun simctl list devices available -j | python3 -c '
import json,sys,re
want_max = len(sys.argv) > 1 and sys.argv[1] == "1"
d=json.load(sys.stdin)["devices"]
rts=sorted([k for k in d if "iOS" in k], key=lambda k:[int(x) for x in re.findall(r"\d+",k)])
for rt in reversed(rts):
    for dev in d[rt]:
        if dev["name"].startswith("iPhone") and (("Pro Max" in dev["name"]) == want_max):
            print(dev["udid"]); sys.exit()
' "${IQRA_STORE:-}")
[ -n "$UDID" ] || { echo "ERREUR : aucun simulateur iPhone"; exit 1; }
xcrun simctl list devices | grep "$UDID" | tee "$OUT/simulateur.txt"
# Le simulateur prend le fuseau horaire du Mac de test : on le met a l heure de Tunis
sudo systemsetup -settimezone Africa/Tunis >/dev/null 2>&1 || sudo ln -sf /usr/share/zoneinfo/Africa/Tunis /etc/localtime || true
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b
if [ "${IQRA_STORE:-}" = "1" ]; then
  # Barre d'etat propre pour les captures App Store : 9:41, batterie pleine, reseau plein
  xcrun simctl status_bar "$UDID" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 \
    --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100 || true
fi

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
# (la console de l'appli peut arriver en retard dans le fichier : on regarde aussi la liste des processus du simulateur)
for i in $(seq 1 240); do
  grep -q "$BUNDLE: " "$OUT/console-appli.txt" 2>/dev/null && break
  xcrun simctl spawn "$UDID" launchctl list 2>/dev/null | grep -q "$BUNDLE" && break
  sleep 1
done
echo "appli lancee apres ${i}s"
# Video filmee en morceaux de 6 min : un seul fichier de 15 min (pres de 1 Go) peut ne jamais etre finalise
enregistrer(){
  k=0
  while [ ! -f "$OUT/stop-video" ]; do
    k=$((k+1))
    xcrun simctl io "$UDID" recordVideo --codec=h264 --force "$OUT/morceau-$(printf %02d $k).mp4" >> "$OUT/video.log" 2>&1 &
    p=$!
    for s in $(seq 1 360); do [ -f "$OUT/stop-video" ] && break; kill -0 $p 2>/dev/null || break; sleep 1; done
    kill -INT $p 2>/dev/null || true
    for s in $(seq 1 180); do kill -0 $p 2>/dev/null || break; sleep 1; done
    m="$OUT/morceau-$(printf %02d $k).mp4"; echo "morceau $k : $(stat -f %z "$m" 2>/dev/null || echo absent) octets" >> "$OUT/video.log"
  done
}
enregistrer &
VIDPID=$!
# Signal a l'auto-test : la video tourne, il peut commencer (il attend ce fichier jusqu'a 5 min)
sleep 4
DATA=$(xcrun simctl get_app_container "$UDID" "$BUNDLE" data 2>/dev/null || true)
if [ -n "$DATA" ]; then mkdir -p "$DATA/Documents" && echo go > "$DATA/Documents/go-video.txt" && echo "signal de depart depose"; fi
[ "${IQRA_STORE:-}" = "1" ] && [ -n "$DATA" ] && echo 1 > "$DATA/Documents/mode-store.txt" && echo "mode captures App Store"
# Captures demandees par l'auto-test (fichier demande-capture-<nom>.txt) : prises tout de suite, sans le bandeau TEST
captures_demandees(){
  while [ ! -f "$OUT/stop-video" ]; do
    for r in "$DATA/Documents"/demande-capture-*.txt; do
      [ -f "$r" ] || continue
      n=$(basename "$r" .txt); n=${n#demande-capture-}
      xcrun simctl io "$UDID" screenshot "$OUT/nommee-$n.png" >/dev/null 2>&1 && echo "capture $n"
      rm -f "$r"; echo ok > "$DATA/Documents/capture-faite-$n.txt"
    done
    sleep 1
  done
}
[ -n "$DATA" ] && { captures_demandees & }

# Captures pendant l'auto-test puis pendant la visite complete (45 min au plus : le parcours des etapes dure jusqu'a 14 min)
debut=$(date +%s); n=0
while :; do
  sleep 30; n=$((n+1)); t=$(( $(date +%s) - debut ))
  if [ $n -le 4 ] || [ $((n % 2)) = 0 ]; then
    xcrun simctl io "$UDID" screenshot "$OUT/capture-$(printf %04d $t)s.png" >/dev/null 2>&1 && echo "capture a ${t}s"
  fi
  grep -q 'VISITE-IQRA-FIN' "$OUT/console-appli.txt" 2>/dev/null && { echo "visite terminee a ${t}s"; break; }
  kill -0 $LAUNCHPID 2>/dev/null || { echo "l'appli ne tourne plus a ${t}s"; break; }
  [ $t -ge 2700 ] && { echo "temps maximum atteint"; break; }
done
sleep 3; xcrun simctl io "$UDID" screenshot "$OUT/capture-fin.png" >/dev/null 2>&1
# Arreter la video proprement (SIGINT pour finaliser le fichier)
sleep 3; touch "$OUT/stop-video"
for i in $(seq 1 200); do kill -0 $VIDPID 2>/dev/null || break; sleep 1; done
ls -la "$OUT"/morceau-*.mp4 2>/dev/null || cat "$OUT/video.log"
# Recoller les morceaux lisibles en une seule video
if command -v ffmpeg >/dev/null; then
  : > "$OUT/morceaux.txt"
  for m in "$OUT"/morceau-*.mp4; do
    [ -f "$m" ] || continue
    if ffprobe -v error -show_entries format=duration -of csv=p=0 "$m" >/dev/null 2>&1; then echo "file '$m'" >> "$OUT/morceaux.txt"; else echo "morceau illisible : $m"; fi
  done
  if [ -s "$OUT/morceaux.txt" ]; then
    ffmpeg -v error -y -f concat -safe 0 -i "$OUT/morceaux.txt" -c copy "$OUT/video-iqra.mp4" && rm -f "$OUT"/morceau-*.mp4
  fi
else
  m=$(ls "$OUT"/morceau-*.mp4 2>/dev/null | head -1); [ -n "$m" ] && mv "$m" "$OUT/video-iqra.mp4"
fi
ls -la "$OUT/video-iqra.mp4" 2>/dev/null || true
# Video plus legere pour la regarder sur un telephone (GitHub refuse les fichiers de plus de 100 Mo)
taille(){ stat -f %z "$1" 2>/dev/null || stat -c %s "$1"; }
if [ -f "$OUT/video-iqra.mp4" ] && command -v ffmpeg >/dev/null; then
  for reglage in "540 30" "420 36"; do
    set -- $reglage
    ffmpeg -v error -y -i "$OUT/video-iqra.mp4" -vf "scale=$1:-2,fps=24" -c:v libx264 -crf $2 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$OUT/video-legere.mp4" || break
    [ "$(taille "$OUT/video-legere.mp4")" -lt 95000000 ] && break
  done
  [ -f "$OUT/video-legere.mp4" ] && mv "$OUT/video-legere.mp4" "$OUT/video-iqra.mp4"
  if [ "$(taille "$OUT/video-iqra.mp4")" -ge 95000000 ]; then
    ffmpeg -v error -y -i "$OUT/video-iqra.mp4" -c copy -f segment -segment_time 400 -reset_timestamps 1 "$OUT/video-iqra-partie%d.mp4" && rm "$OUT/video-iqra.mp4"
  fi
elif [ -f "$OUT/video-iqra.mp4" ] && command -v avconvert >/dev/null; then
  avconvert --preset Preset960x540 --source "$OUT/video-iqra.mp4" --output "$OUT/video-legere.mp4" --replace >/dev/null 2>&1 \
    && mv "$OUT/video-legere.mp4" "$OUT/video-iqra.mp4" || true
fi
ls -la "$OUT"/video-iqra*.mp4 2>/dev/null

ALIVE=0
kill -0 $LAUNCHPID 2>/dev/null && ALIVE=1
grep -qE "terminating due to|Fatal error|EXC_BAD" "$OUT/console-appli.txt" && ALIVE=0
DATA=$(xcrun simctl get_app_container "$UDID" "$BUNDLE" data 2>/dev/null || true)
[ -n "$DATA" ] && cp "$DATA/Documents/test-iqra.json" "$DATA/Documents/visite-iqra.json" "$OUT/" 2>/dev/null || true
kill $LOGPID $LAUNCHPID 2>/dev/null || true
find ~/Library/Logs/DiagnosticReports -name 'App*' -newer "$APP" -exec cp {} "$OUT/" \; 2>/dev/null || true

grep -E 'TEST-IQRA|VISITE|\[AdMob\]|\[error\]|ERROR MESSAGE' "$OUT/console-appli.txt" > "$OUT/tests.txt" 2>/dev/null || true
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

python3 - "$OUT" <<'PY'
import json,sys,os,re
out=sys.argv[1]; v=None
f=os.path.join(out,'visite-iqra.json')
if os.path.exists(f): v=json.load(open(f))
else:
    et=[];pb=[]
    for l in open(os.path.join(out,'console-appli.txt'),errors='replace'):
        m=re.search(r'\[VISITE\] (\{.*\})',l)
        if not m: continue
        try: o=json.loads(m.group(1))
        except Exception: continue
        if 'probleme' in o: pb.append(o['probleme'])
        elif 'element' in o: et.append(o)
    if et or pb: v={'incomplet':True,'etapes':et,'problemes':pb,'non_cliques':[],'boutons_testes':len(et)}
L=['## Visite complete : chaque bouton touche','']
if not v: L.append("La visite n'a pas demarre (voir console-appli.txt).")
else:
    if v.get('incomplet'): L.append('Visite interrompue avant la fin, resultats partiels.')
    et=v['etapes']; pb=v['problemes']
    L.append(f"**{len(et)} essais, {len(pb)} problemes trouves**" + (f", en {v['duree_s']//60} min" if v.get('duree_s') else ''))
    L+=['','### Problemes trouves','']
    vus=set()
    for p in pb:
        k=(p['ou'],p['quoi'])
        if k in vus: continue
        vus.add(k); L.append(f"- **{p['ou']}** : {p['quoi']}" + (f" ({p['detail']})" if p.get('detail') else ''))
    if not pb: L.append('- Aucun')
    sans=[e for e in et if e.get('resultat')=='aucun effet visible']
    if sans:
        L+=['','### Boutons sans effet visible (a regarder)','']
        L+=[f"- {e['ou']} > {e['element']}" for e in sans]
    if v.get('non_cliques'):
        L+=['','### Non touches volontairement','']
        L+=[f"- {e['ou']} > {e['element']} : {e['raison']}" for e in v['non_cliques']]
    L+=['','### Tous les essais','','| Ou | Bouton | Resultat | Effet |','|---|---|---|---|']
    for e in et: L.append('| '+' | '.join(str(e.get(k,'')).replace('|','/').replace('\n',' ')[:120] for k in ('ou','element','resultat','effet'))+' |')
txt='\n'.join(L); print('\n'.join(L[:60]))
open(os.path.join(out,'problemes.md'),'w').write(txt)
s=os.environ.get('GITHUB_STEP_SUMMARY')
if s: open(s,'a').write(txt+'\n')
PY

echo "=== Console de l'appli (fin) ==="; tail -40 "$OUT/console-appli.txt"
if [ "$ALIVE" = 1 ]; then echo "RESULTAT : l'appli tourne toujours"; else echo "RESULTAT : l'appli s'est arretee (plantage ?)"; exit 1; fi
