/* Visite complete d'Iqra sur iPhone — injectee UNIQUEMENT dans la compilation de test du simulateur.
   Touche chaque bouton visible de chaque page, menu et fenetre, teste le defilement, joue une etape
   entiere, l'entrainement et la lecture, et note les erreurs et les problemes d'affichage.
   Ne touche pas aux actions qui ecrivent dans la vraie base Firebase, ouvrent un compte,
   demandent l'autorisation des notifications ou affichent une vraie pub. */
(function(){
  var ETAPES = [], PROBLEMES = [], NON_CLIQUES = [], EVENEMENTS = [];
  var t0 = Date.now(), erreurs = [], LIMITE_MS = 30*60*1000;
  function delai(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function log(o){ try{ console.log('[VISITE] ' + JSON.stringify(o)); }catch(e){} }
  function probleme(ou, quoi, detail){
    if(PROBLEMES.some(function(p){ return p.ou === ou && p.quoi === quoi; })) return;
    var p = {ou:ou, quoi:quoi, detail:String(detail||'').slice(0,300)}; PROBLEMES.push(p); log({probleme:p});
  }
  function etape(ou, element, resultat, effet){ var e = {ou:ou, element:element, resultat:resultat, effet:effet||''}; ETAPES.push(e); log(e); }
  function evt(type, txt){ EVENEMENTS.push(type+' : '+String(txt||'').replace(/\s+/g,' ').slice(0,160)); }
  function tropTard(){ return Date.now() - t0 > LIMITE_MS; }

  /* --- Erreurs JavaScript --- */
  window.addEventListener('error', function(e){ erreurs.push('Erreur JS : '+e.message+' (ligne '+e.lineno+')'); });
  window.addEventListener('unhandledrejection', function(e){ var r = e.reason; erreurs.push('Promesse rejetee : '+String(r && (r.message||r.code) || r).slice(0,200)); });
  var ceOrig = console.error;
  console.error = function(){ try{ erreurs.push('console.error : '+Array.prototype.map.call(arguments, function(a){ return a && a.message ? a.message : String(a); }).join(' ').slice(0,200)); }catch(e){} return ceOrig.apply(console, arguments); };

  /* --- Fenetres systeme et liens : notes au lieu de bloquer l'ecran --- */
  window.alert = function(m){ evt('Message affiche', m); };
  window.confirm = function(m){ evt('Confirmation demandee (reponse oui)', m); return true; };
  window.prompt = function(m, d){ evt('Saisie demandee', m); return d || 'Testeur'; };
  window.open = function(u){ evt('Lien externe', u); return null; };
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if(a && /^(https?:|mailto:|tel:|whatsapp:|intent:|market:|itms)/i.test(a.getAttribute('href'))){ e.preventDefault(); evt('Lien', a.getAttribute('href')); }
  }, true);
  /* Partage et pubs : remplaces par une note (une vraie feuille de partage ou une pub plein ecran bloquerait la suite) */
  var remplaces = {};
  function remplacer(plugin, fn, retour){
    try{
      var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins[plugin]; if(!P) return;
      var f = function(o){ evt(plugin+'.'+fn+' appele', o && (o.text || o.title || o.url || o.adId) || ''); return Promise.resolve(retour || {}); };
      try{ P[fn] = f; }catch(e){}
      if(P[fn] !== f){ try{ Object.defineProperty(P, fn, {value:f, configurable:true, writable:true}); }catch(e){} }
      remplaces[plugin+'.'+fn] = (P[fn] === f);
    }catch(e){ remplaces[plugin+'.'+fn] = false; }
  }

  /* --- Bandeau en bas de l'ecran pour suivre la video --- */
  var bandeau;
  function legende(txt){
    if(!bandeau){
      bandeau = document.createElement('div');
      bandeau.style.cssText = 'position:fixed;left:6px;right:6px;bottom:4px;z-index:2147483647;pointer-events:none;background:rgba(0,0,0,.75);color:#fff;font:600 13px -apple-system,Helvetica,Arial;padding:5px 8px;border-radius:8px;direction:ltr;text-align:left;';
      document.documentElement.appendChild(bandeau);
    }
    bandeau.textContent = 'TEST ' + Math.floor((Date.now()-t0)/60000) + ':' + ('0'+Math.floor((Date.now()-t0)/1000)%60).slice(-2) + '  ' + txt;
  }

  /* --- Outils --- */
  function affiche(el){
    if(!el || !el.isConnected || el === bandeau) return false;
    var r = el.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false;
    if(r.right <= 0 || r.left >= innerWidth) return false;          // hors ecran sur le cote (menu ferme)
    for(var p = el; p && p !== document.documentElement; p = p.parentElement){
      var s = getComputedStyle(p);
      if(s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false;
    }
    return true;
  }
  function nom(el){
    var t = (el.innerText || el.textContent || '').replace(/\s+/g,' ').trim();
    if(!t) t = el.getAttribute('aria-label') || el.title || el.id || '';
    var oc = (el.getAttribute('onclick') || '').split('(')[0].trim();
    return (t.slice(0,40) || '(icone)') + (oc ? ' ['+oc+']' : '');
  }
  function cliquables(racine){
    var sel = 'button, [onclick], a[href], .level-card, .surah-row, .juz-btn, .mode-tab, select';
    var liste = Array.prototype.slice.call(racine.querySelectorAll(sel)).filter(affiche);
    return liste.filter(function(el){ return !liste.some(function(o){ return o !== el && o.contains(el) && (o.tagName === 'BUTTON' || o.hasAttribute('onclick')); }); });
  }
  var INTERDITS = [
    [/loginWithGoogle|signInWithGoogle/, 'connexion Google : a tester avec le vrai fichier Firebase iOS'],
    [/loginWithApple|signInWithApple/, 'connexion Apple : a tester sur un vrai iPhone avec le compte Apple'],
    [/loginWithPseudo|createDuel|acceptDuel|declineDuel|rematchDuel|startOnlineGame/, 'ecrirait dans la vraie base Firebase (compte ou duel)'],
    [/deleteMyAccount|logoutUser/, 'compte : suppression ou deconnexion'],
    [/IqraPrayer\.(enable|test)|prayerOptYes|changeExactNotificationSetting/, 'demande l\'autorisation des notifications iOS (a toucher sur un vrai iPhone)'],
    [/NativeAds\.privacyOptions/, 'fenetre de consentement pub de Google'],
    [/installApp|dismissInstall|exportValidation/, 'fonction de la version web, pas de l\'appli']
  ];
  function interdit(el){
    var oc = (el.getAttribute('onclick') || '') + ' ' + (el.id || '');
    for(var i = 0; i < INTERDITS.length; i++) if(INTERDITS[i][0].test(oc)) return INTERDITS[i][1];
    if(/watchAd|offerRewardLife|hintWatchAd|noLivesWatchAd|stageAdThen|watchAdForStars/.test(oc) && !(remplaces['AdMob.showRewardVideoAd'] && remplaces['AdMob.showInterstitial'])) return 'afficherait une vraie pub plein ecran';
    if(/share|Share/.test(oc) && !remplaces['Share.share']) return 'ouvrirait la feuille de partage iOS';
    return null;
  }
  function estFenetre(el){
    if(el === bandeau || el.id === 'homeBar' || /topbar/.test(el.className)) return false;
    var s = getComputedStyle(el); if(s.position !== 'fixed') return false;
    if(!(parseInt(s.zIndex, 10) >= 50)) return false;
    if(!el.firstElementChild) return false;                           // simple fond sombre
    var r = el.getBoundingClientRect();
    if(r.width * r.height < innerWidth * innerHeight * 0.15) return false;
    return affiche(el);
  }
  function fenetresOuvertes(){
    var l = Array.prototype.filter.call(document.querySelectorAll('body *'), estFenetre);
    return l.filter(function(el){ return !l.some(function(o){ return o !== el && o.contains(el); }); });
  }
  var MOTS_FERMER = /إغلاق|×|✕|رجوع|close|إلغاء|لاحق|ليس الآن|تخطي|حسناً|حسنا|فهمت/i;
  function boutonFermer(f){
    return Array.prototype.find.call(f.querySelectorAll('button, [onclick]'), function(x){ return affiche(x) && MOTS_FERMER.test((x.innerText||'') + ' ' + (x.getAttribute('onclick')||'') + ' ' + (x.getAttribute('aria-label')||'')); });
  }
  var FERMETURES = ['closeShop','closeAbout','closeContact','closePrivacy','closePrayerPanel','closeProfile','hideProfileModal','closeAvatarPicker','closeBadgeInfo','closeHintInfo','closeNoLivesCard','closeDuelResult','closeInterstitiel','closeSidebar','closeIntro','closeStreakInfo','closeStageResult','hideLoading'];
  async function toutFermer(ou){
    FERMETURES.forEach(function(f){ try{ if(typeof window[f] === 'function') window[f](); }catch(e){} });
    await delai(500);
    var restes = fenetresOuvertes();
    for(var i = 0; i < restes.length; i++){
      var f = restes[i], b = boutonFermer(f), id = f.id || String(f.className).split(' ')[0];
      if(b){ try{ b.click(); }catch(e){} }
      else {
        probleme('Fenetre ' + id, 'aucun bouton pour la fermer ou la refuser (l\'iPhone n\'a pas de bouton retour)', 'vue apres : ' + (ou||'') + ' ; texte : ' + (f.innerText||'').replace(/\s+/g,' ').slice(0,90));
        f.style.display = 'none';
      }
    }
    if(restes.length) await delai(400);
  }
  function signature(){
    return [document.body.innerText.length, fenetresOuvertes().length, (document.scrollingElement||document.body).scrollTop, document.body.className, document.querySelectorAll('[style*="display: none"],[style*="display:none"]').length].join('|');
  }
  function controleAffichage(ou){
    var de = document.documentElement;
    if(de.scrollWidth > innerWidth + 4) probleme(ou, 'la page deborde sur le cote (defilement horizontal)', de.scrollWidth+' px pour un ecran de '+innerWidth+' px');
    cliquables(document.body).forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.right > innerWidth + 3 || r.left < -3) probleme(ou, 'bouton coupe par le bord de l\'ecran', nom(el));
    });
  }
  async function defiler(el, ou){
    var max = el.scrollHeight - el.clientHeight; if(max < 40) return;
    if(el !== document.scrollingElement){ var oy = getComputedStyle(el).overflowY; if(oy !== 'auto' && oy !== 'scroll') return; }
    legende(ou + ' : defilement');
    var depart = el.scrollTop;
    el.scrollTop = 0; await delai(300); var haut = el.scrollTop;
    for(var i = 1; i <= 12; i++){ el.scrollTop = Math.round(max * i / 12); await delai(140); }
    await delai(500); var bas = el.scrollTop;
    for(var j = 11; j >= 0; j--){ el.scrollTop = Math.round(max * j / 12); await delai(60); }
    el.scrollTop = depart;
    var ok = Math.abs(bas - haut) > 30;
    etape(ou, 'defilement', ok ? 'OK' : 'BLOQUE', ok ? Math.round(Math.abs(bas-haut))+' px parcourus' : '');
    if(!ok) probleme(ou, 'le defilement ne bouge pas', 'contenu '+el.scrollHeight+' px, visible '+el.clientHeight+' px');
  }
  async function defilerTout(racine, ou){
    if(racine === document.body) await defiler(document.scrollingElement, ou);
    var zones = Array.prototype.filter.call(racine.querySelectorAll('*'), function(el){
      if(!affiche(el)) return false; var oy = getComputedStyle(el).overflowY;
      return (oy === 'auto' || oy === 'scroll') && el.scrollHeight - el.clientHeight > 40;
    });
    zones = zones.filter(function(z){ return !zones.some(function(o){ return o !== z && o.contains(z); }); }).slice(0, 4);
    if(racine !== document.body && !zones.length) await defiler(document.scrollingElement, ou);
    for(var i = 0; i < zones.length; i++) await defiler(zones[i], ou + ' (zone ' + (zones[i].id || String(zones[i].className).split(' ')[0] || i+1) + ')');
  }

  /* --- Toucher un element et noter ce qui se passe --- */
  var dejaVus = new Set();
  async function toucher(el, ou, profondeur, retour, racine){
    var n = nom(el), cle = ou + '|' + n;
    if(dejaVus.has(cle)) return; dejaVus.add(cle);
    if(tropTard()){ NON_CLIQUES.push({ou:ou, element:n, raison:'temps de test depasse'}); return; }
    var raison = interdit(el);
    if(raison){ NON_CLIQUES.push({ou:ou, element:n, raison:raison}); return; }
    try{ el.scrollIntoView({block:'center'}); }catch(e){}
    legende(ou + ' > ' + n);
    var contour = el.style.outline; el.style.outline = '3px solid #ff3b30';
    await delai(350);
    el.style.outline = contour;
    var avant = signature(), fenAvant = fenetresOuvertes(), nbErr = erreurs.length, nbEvt = EVENEMENTS.length;
    var dansRacine = racine ? cliquables(racine) : [];
    try{
      if(el.tagName === 'SELECT'){
        var opts = Array.prototype.filter.call(el.options, function(o){ return !o.disabled && o.index !== el.selectedIndex; });
        if(opts.length){ el.value = opts[0].value; el.dispatchEvent(new Event('change', {bubbles:true})); evt('Liste', 'choix ' + opts[0].textContent); }
      } else el.click();
    } catch(e){ erreurs.push('Exception au clic : ' + e.message); }
    await delai(1100);
    var nouvelles = fenetresOuvertes().filter(function(f){ return fenAvant.indexOf(f) < 0; });
    var effet = [];
    if(nouvelles.length) effet.push('ouvre ' + nouvelles.map(function(f){ return f.id || String(f.className).split(' ')[0]; }).join(', '));
    if(EVENEMENTS.length > nbEvt) effet.push(EVENEMENTS.slice(nbEvt).join(' / '));
    if(!effet.length && signature() !== avant) effet.push('l\'ecran change');
    var errs = erreurs.slice(nbErr);
    if(errs.length) probleme(ou + ' > ' + n, 'erreur JavaScript au toucher', errs.join(' | '));
    etape(ou, n, errs.length ? 'ERREUR' : (effet.length ? 'OK' : 'aucun effet visible'), effet.join(' ; '));
    if(profondeur < 1){
      // fenetres ouvertes par ce bouton : defilement, chaque bouton, puis fermeture
      for(var k = 0; k < nouvelles.length; k++){
        var f = nouvelles[k], fn = ou + ' > ' + (f.id || 'fenetre');
        await defilerTout(f, fn);
        var bs = cliquables(f);
        for(var b = 0; b < bs.length; b++){
          if(!affiche(f)) { try{ el.click(); }catch(e){} await delai(900); }
          if(!affiche(bs[b]) || bs[b] === boutonFermer(f)) continue;
          await toucher(bs[b], fn, profondeur + 1, null, f);
        }
        if(affiche(f)){
          var fermer = boutonFermer(f);
          if(fermer){
            legende(fn + ' > fermer');
            fermer.click(); await delai(900);
            etape(fn, 'fermer ('+nom(fermer)+')', affiche(f) ? 'ERREUR' : 'OK', affiche(f) ? 'la fenetre reste ouverte' : 'fenetre fermee');
            if(affiche(f)) probleme(fn, 'le bouton fermer ne ferme pas la fenetre', nom(fermer));
          }
        }
      }
      // sous-ecran dans la meme page (par ex. une sourate ouverte) : ses nouveaux boutons
      if(!nouvelles.length && racine){
        var neufs = cliquables(racine).filter(function(x){ return dansRacine.indexOf(x) < 0; }).slice(0, 14);
        if(neufs.length){
          await defilerTout(racine, ou + ' > ' + n);
          for(var q = 0; q < neufs.length; q++){
            if(!affiche(neufs[q])){ if(retour){ await retour(); } try{ el.click(); }catch(e){} await delai(1000); }
            if(affiche(neufs[q])) await toucher(neufs[q], ou + ' > ' + n, profondeur + 1, null, racine);
          }
        }
      }
    }
    await toutFermer(ou + ' > ' + n);
    if(retour){ try{ await retour(); }catch(e){} }
  }

  async function balayer(racine, ou, retour){
    controleAffichage(ou);
    await defilerTout(racine, ou);
    var liste = cliquables(racine);
    log({balayage:ou, boutons:liste.length});
    for(var i = 0; i < liste.length; i++){
      var el = liste[i];
      if(!affiche(el) && retour) await retour();
      if(!affiche(el)) continue;
      await toucher(el, ou, 0, retour, racine);
    }
  }
  async function aller(p){ await toutFermer('changement de page'); try{ window.goPage(p); }catch(e){ erreurs.push('goPage('+p+') : '+e.message); } await delai(1000); }
  function visibles(sel, racine){ return Array.prototype.filter.call((racine||document).querySelectorAll(sel), affiche); }

  /* --- Etape entiere du parcours : 20 questions --- */
  async function partieComplete(){
    legende('Partie complete : etape du parcours');
    await aller(2);
    var nbErr = erreurs.length, repondu = 0, fausses = 0, ecranFin = null;
    try{ window.resumePlay ? resumePlay() : playCurrentStage(); }catch(e){ probleme('Partie', 'lancement impossible', e.message); return; }
    for(var q = 0; q < 60 && !tropTard(); q++){
      await delai(1600);
      // Les petits messages (rang, objectif du jour) ne sont pas la fin de l'etape
      var fen = fenetresOuvertes().filter(function(f){ return !f.classList.contains('levelup-toast'); });
      if(fen.length){ ecranFin = fen[0]; break; }
      var opts = visibles('#optionsGrid .option-btn').filter(function(b){ return !b.disabled; });
      if(!opts.length){
        var suite = visibles('#nextBtn, .next-btn')[0];
        if(suite){ suite.click(); continue; }
        if(q > 3 && !visibles('#gamePlayScreen').length) break;
        continue;
      }
      var Q = null, bonne = null;
      try{ Q = G.qs[G.idx]; bonne = Array.isArray(Q.b) ? Q.b[(G.f2step||1)-1] : Q.b; }catch(e){}
      var faux = (repondu % 6 === 4);
      var choix = opts.find(function(b){ return faux ? b.textContent.trim() !== String(bonne).trim() : b.textContent.trim() === String(bonne).trim(); }) || opts[0];
      legende('Partie : question ' + ((typeof G !== 'undefined' && G && G.idx !== undefined) ? G.idx + 1 : repondu + 1) + (faux ? ' (reponse fausse expres)' : ''));
      choix.style.outline = '3px solid #ff3b30'; await delai(400);
      choix.click(); repondu++; if(faux) fausses++;
      await delai(1300);
      var n = visibles('#nextBtn')[0];
      if(n && !visibles('#optionsGrid .option-btn').some(function(b){ return !b.disabled; })) n.click();
    }
    var errs = erreurs.slice(nbErr);
    etape('Partie complete', repondu + ' reponses (' + fausses + ' fausses expres)', errs.length ? 'ERREUR' : 'OK', ecranFin ? 'ecran de fin : ' + (ecranFin.id || '') : 'pas d\'ecran de fin vu');
    if(errs.length) probleme('Partie complete', 'erreurs JavaScript pendant la partie', errs.slice(0,5).join(' | '));
    if(repondu < 5) probleme('Partie complete', 'la partie ne s\'est pas deroulee', repondu + ' reponses seulement');
    await delai(2500);
    if(ecranFin && affiche(ecranFin)){
      await defilerTout(ecranFin, 'Fin d\'etape > ' + (ecranFin.id || 'fenetre'));
      var bs = cliquables(ecranFin);
      etape('Fin d\'etape', 'boutons de l\'ecran de fin', 'OK', bs.map(nom).join(' / '));
      var retourBtn = bs.find(function(b){ return /closeStageResult|رجوع|المسار|إغلاق/.test((b.getAttribute('onclick')||'') + b.innerText); });
      if(retourBtn){ legende('Fin d\'etape > ' + nom(retourBtn)); retourBtn.click(); await delai(1500); }
    }
    await toutFermer('fin d\'etape');
  }

  /* --- Entrainement : choix multiple, ecriture, sourate en ligne --- */
  async function entrainement(){
    var ou = 'Entrainement';
    await aller(1);
    try{ backToTrainSelect(); }catch(e){}
    var sel = document.getElementById('trainSurahSelect');
    if(!sel){ probleme(ou, 'liste des sourates introuvable', ''); return; }
    var essais = [['juzamma','juz Amma, 4 choix','mcq'], ['juzamma','juz Amma, ecrire le mot','easy']];
    var loc = Array.prototype.find.call(sel.options, function(o){ return /^local_/.test(o.value); });
    var enl = Array.prototype.find.call(sel.options, function(o){ return o.value === 'online_36'; });
    if(loc) essais.push([loc.value, 'sourate sans internet, 4 choix', 'mcq']);
    if(enl) essais.push([enl.value, 'sourate Yasin par internet, 4 choix', 'mcq']);
    for(var i = 0; i < essais.length && !tropTard(); i++){
      var e = essais[i], nbErr = erreurs.length, bonnes = 0;
      legende(ou + ' : ' + e[1]);
      try{ backToTrainSelect(); }catch(x){}
      await delai(700);
      sel.value = e[0]; sel.dispatchEvent(new Event('change', {bubbles:true}));
      try{ setTrainDiff(e[2], document.getElementById(e[2] === 'mcq' ? 'tdHard' : 'tdEasy')); }catch(x){}
      await delai(600);
      try{ var r = startTraining(); if(r && r.catch) r.catch(function(x){ erreurs.push('startTraining : ' + (x && x.message)); }); }catch(x){ erreurs.push('startTraining : ' + x.message); }
      await delai(e[0].indexOf('online_') === 0 ? 7000 : 1500);
      var nbQ = (typeof trainState !== 'undefined' && trainState && trainState.qs) ? trainState.qs.length : 0;
      for(var k = 0; k < 3 && nbQ; k++){
        var q = trainState.qs[trainState.idx]; if(!q) break;
        if(e[2] === 'mcq'){
          var b = visibles('#trainMcqWrap .option-btn').find(function(x){ return x.textContent.trim() === String(q.b).trim(); });
          if(b){ legende(ou + ' : ' + e[1] + ', question ' + (k+1)); b.style.outline = '3px solid #ff3b30'; await delai(400); b.click(); bonnes++; }
        } else {
          var inp = document.getElementById('trainInput');
          if(inp && affiche(inp)){ legende(ou + ' : ecriture du mot, question ' + (k+1)); inp.value = String(q.b); inp.dispatchEvent(new Event('input', {bubbles:true})); await delai(700); try{ checkTrainAnswer(); bonnes++; }catch(x){ erreurs.push('checkTrainAnswer : ' + x.message); } }
        }
        await delai(1400);
        var nx = document.getElementById('trainNextBtn');
        if(nx && affiche(nx)) nx.click(); else { try{ nextTrainQ(); }catch(x){} }
        await delai(900);
      }
      var errs = erreurs.slice(nbErr);
      etape(ou, e[1], (errs.length || !nbQ) ? 'ERREUR' : 'OK', nbQ + ' questions chargees, ' + bonnes + ' bonnes reponses donnees');
      if(!nbQ) probleme(ou + ' : ' + e[1], 'aucune question chargee', '');
      if(errs.length) probleme(ou + ' : ' + e[1], 'erreur JavaScript', errs.slice(0,3).join(' | '));
    }
    try{ backToTrainSelect(); }catch(e){}
  }

  /* --- Lecture : ouvrir une sourate, defiler, versets suivants, favori, retour --- */
  async function lecture(){
    var ou = 'Lecture';
    await aller(0);
    try{ backToList(); }catch(e){}
    await delai(800);
    var rows = visibles('.surah-row');
    etape(ou, 'liste des sourates', rows.length >= 100 ? 'OK' : 'ERREUR', rows.length + ' sourates affichees');
    if(rows.length < 100) probleme(ou, 'liste des sourates incomplete', rows.length + ' sur 114');
    await defilerTout(document.body, ou + ' : liste des sourates');
    var cibles = [rows[1], rows[35], rows[rows.length-1]].filter(Boolean);
    for(var i = 0; i < cibles.length && !tropTard(); i++){
      var r = cibles[i], titre = (r.innerText||'').replace(/\s+/g,' ').slice(0,30), nbErr = erreurs.length;
      try{ backToList(); }catch(e){}
      await delai(600);
      r.scrollIntoView({block:'center'}); legende(ou + ' : ouvrir ' + titre); r.style.outline = '3px solid #ff3b30'; await delai(400);
      r.click(); await delai(5000);
      var vue = document.getElementById('readSurahView');
      var txt = vue ? (vue.innerText||'').length : 0;
      var ok = vue && affiche(vue) && txt > 200;
      etape(ou, 'ouvrir ' + titre, ok ? 'OK' : 'ERREUR', txt + ' caracteres de texte');
      if(!ok) probleme(ou + ' : ' + titre, 'la sourate ne s\'affiche pas', txt + ' caracteres');
      await defilerTout(document.body, ou + ' : ' + titre);
      var plus = visibles('[onclick*="loadMoreVerses"]')[0];
      if(plus){ plus.scrollIntoView({block:'center'}); legende(ou + ' : versets suivants'); plus.click(); await delai(3000); etape(ou, 'versets suivants (' + titre + ')', (vue.innerText||'').length > txt ? 'OK' : 'aucun effet visible', ''); }
      var fav = visibles('[onclick*="toggleFavAyah"]')[0];
      if(fav){ fav.scrollIntoView({block:'center'}); legende(ou + ' : favori'); fav.click(); await delai(900); etape(ou, 'mettre un verset en favori', 'OK', ''); fav.click(); await delai(600); }
      var errs = erreurs.slice(nbErr);
      if(errs.length) probleme(ou + ' : ' + titre, 'erreur JavaScript', errs.slice(0,3).join(' | '));
    }
    var ret = visibles('[onclick*="backToList"]')[0];
    if(ret){ legende(ou + ' : retour a la liste'); ret.click(); await delai(900); etape(ou, 'retour a la liste', affiche(document.getElementById('readSurahList')) ? 'OK' : 'ERREUR', ''); }
  }

  /* --- Verification des 2 corrections iPhone (12 dec.) --- */
  async function infoBarre(){ try{ var SB = Capacitor.Plugins.StatusBar; if(!SB) return null; var i = await SB.getInfo(); return i && i.style; }catch(e){ return 'erreur : ' + e.message; } }
  async function verifCartepriere(){
    legende('Correction 1 : carte تذكير قبل الأذان');
    // La carte s'affiche d'elle-meme au 1er lancement, des que l'appli est au calme (pas de partie en cours).
    var carte = document.getElementById('prayerOptIn');
    if(!carte){
      try{ var gp = document.getElementById('gamePlayScreen'); if(gp && affiche(gp) && typeof window.goPage === 'function') window.goPage(2); }catch(e){}
      await toutFermer('attente de la carte de priere');
      try{ window.goPage(2); }catch(e){}
      for(var k = 0; k < 30 && !carte; k++){ await delai(2000); carte = document.getElementById('prayerOptIn'); }
    }
    if(!carte){ probleme('Carte rappel de priere', 'ne s\'est pas affichee en 60 s', 'reglage iqra_prayer_notif_on = ' + (function(){ try{ return localStorage.getItem('iqra_prayer_notif_on'); }catch(e){ return '?'; } })()); return; }
    await delai(2500);
    var b = document.getElementById('prayerOptLater');
    if(!b || !affiche(b)){ probleme('Carte rappel de priere', 'pas de bouton لاحقاً pour refuser', ''); return; }
    legende('Correction 1 : toucher لاحقاً');
    b.style.outline = '3px solid #ff3b30'; await delai(1800);
    b.click(); await delai(1500);
    var fermee = !document.getElementById('prayerOptIn');
    etape('Carte rappel de priere', 'لاحقاً', fermee ? 'ok' : 'reste ouverte', fermee ? 'carte fermee, rappel laisse en pause (activable dans le menu)' : '');
    if(!fermee) probleme('Carte rappel de priere', 'le bouton لاحقاً ne ferme pas la carte', '');
  }
  function themeSombre(){ try{ return typeof isDark === 'undefined' ? !document.body.classList.contains('light') : !!isDark; }catch(e){ return true; } }
  async function verifBarreEtat(attendu, ou){
    attendu = 'DARK';   // v2.7.0 : la barre du haut est sombre dans les deux themes
    await delai(600);
    var st = await infoBarre();
    var bon = st === attendu;
    etape(ou, 'Heure et batterie en haut', bon ? 'ok' : 'a verifier', 'style ' + st + ' (attendu ' + attendu + ')');
    if(!bon) probleme(ou, 'l\'heure et la batterie ne suivent pas le theme', 'style ' + st + ', attendu ' + attendu);
  }

  async function lancer(){
    if(window.__iqraModeStore){ console.log('[VISITE-IQRA-FIN] {"mode_store":true,"boutons_testes":0,"problemes":0}'); return; }
    remplacer('Share', 'share');
    remplacer('AdMob', 'showInterstitial');
    remplacer('AdMob', 'showRewardVideoAd', {type:'reward', amount:1});
    log({remplaces:remplaces});
    legende('Debut de la visite complete');
    await verifCartepriere();
    await verifBarreEtat('DARK', 'Mode nuit');
    await toutFermer('demarrage');
    await delai(1200);

    var PAGES = [[2,'Page مسابقة'],[0,'Page قراءة'],[1,'Page تدريب'],[3,'Page حسابي']];
    for(var i = 0; i < PAGES.length; i++){
      var p = PAGES[i][0];
      await aller(p);
      var page = document.getElementById(['pageLecture','pageEntrainement','pageJeu','pageClassement'][p]);
      for(var att = 0; att < 20 && page && !affiche(page); att++) await delai(500);   // Mac lent : la page apparait en fondu
      if(!page || !affiche(page)){ probleme(PAGES[i][1], 'la page ne s\'affiche pas', ''); continue; }
      await balayer(page, PAGES[i][1], (function(pp){ return function(){ return aller(pp); }; })(p));
    }
    await aller(2);
    var haut = document.querySelector('.topbar'); if(haut) await balayer(haut, 'Barre du haut', function(){ return aller(2); });
    try{ if(!themeSombre()) toggleTheme(); }catch(e){}   // le bouton de theme a pu passer en mode jour
    var bas = document.getElementById('homeBar'); if(bas) await balayer(bas, 'Barre du bas', function(){ return aller(2); });
    var ouvrirMenu = async function(){ await toutFermer('menu'); try{ openSidebar(); }catch(e){} await delai(900); };
    await ouvrirMenu();
    var menu = document.getElementById('sidebar');
    if(menu && affiche(menu)) await balayer(menu, 'Menu lateral', ouvrirMenu); else probleme('Menu lateral', 'ne s\'ouvre pas', '');
    await toutFermer('menu');

    await lecture();
    await entrainement();
    await partieComplete();

    // Mode jour : un tour rapide des 4 pages pour voir les couleurs
    legende('Mode jour'); try{ if(themeSombre()) toggleTheme(); }catch(e){ probleme('Theme', 'erreur', e.message); }
    await delai(1200);
    legende('Correction 2 : mode jour, heure et batterie en haut de l\'ecran');
    await verifBarreEtat('LIGHT', 'Mode jour');
    await delai(4000);
    for(var j = 0; j < 4; j++){ await aller([2,0,1,3][j]); legende('Mode jour : page ' + (j+1)); await delai(1500); }
    try{ if(!themeSombre()) toggleTheme(); }catch(e){}
    await aller(2);
    legende('Retour au mode nuit : heure et batterie en blanc'); await verifBarreEtat('DARK', 'Retour mode nuit'); await delai(3000);
    await aller(2);

    await toutFermer('fin');
    var fin = {duree_s: Math.round((Date.now()-t0)/1000), boutons_testes: ETAPES.length, problemes: PROBLEMES, non_cliques: NON_CLIQUES, etapes: ETAPES, remplaces: remplaces};
    legende('Fin : ' + ETAPES.length + ' essais, ' + PROBLEMES.length + ' problemes');
    try{ await Capacitor.Plugins.Filesystem.writeFile({path:'visite-iqra.json', data:JSON.stringify(fin), directory:'DOCUMENTS', encoding:'utf8'}); }catch(e){ log('ecriture fichier : '+e); }
    console.log('[VISITE-IQRA-FIN] ' + JSON.stringify({duree_s:fin.duree_s, boutons_testes:fin.boutons_testes, problemes:PROBLEMES.length}));
  }
  window.addEventListener('iqra-selftest-fin', function(){ setTimeout(function(){ lancer().catch(function(e){ console.log('[VISITE-IQRA-FIN] {"erreur":' + JSON.stringify(String(e && e.message || e)) + '}'); }); }, 2000); });
})();
