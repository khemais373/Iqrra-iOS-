/* Visite complete d'Iqra sur iPhone — injectee UNIQUEMENT dans la compilation de test du simulateur.
   Touche chaque bouton visible de chaque page, menu et fenetre, teste le defilement,
   note les erreurs et les problemes d'affichage. Ne touche pas aux actions qui ecrivent
   dans la vraie base Firebase, ouvrent un compte, ou affichent une vraie pub. */
(function(){
  var ETAPES = [], PROBLEMES = [], NON_CLIQUES = [], EVENEMENTS = [];
  var t0 = Date.now(), erreurs = [];
  function delai(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function log(o){ try{ console.log('[VISITE] ' + JSON.stringify(o)); }catch(e){} }
  function probleme(ou, quoi, detail){ var p = {ou:ou, quoi:quoi, detail:String(detail||'').slice(0,300)}; PROBLEMES.push(p); log({probleme:p}); }
  function evt(type, txt){ EVENEMENTS.push(type+' : '+String(txt||'').slice(0,160)); }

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
      bandeau.style.cssText = 'position:fixed;left:6px;right:6px;bottom:4px;z-index:2147483647;pointer-events:none;background:rgba(0,0,0,.72);color:#fff;font:600 13px -apple-system,Helvetica,Arial;padding:5px 8px;border-radius:8px;direction:ltr;text-align:left;';
      document.documentElement.appendChild(bandeau);
    }
    bandeau.textContent = 'TEST ' + Math.round((Date.now()-t0)/1000) + 's : ' + txt;
  }

  /* --- Outils --- */
  function visible(el){
    if(!el || !el.isConnected) return false;
    var r = el.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false;
    var s = getComputedStyle(el); if(s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false;
    for(var p = el; p && p !== document.body; p = p.parentElement){ var ps = getComputedStyle(p); if(ps.display === 'none' || ps.visibility === 'hidden') return false; }
    return true;
  }
  function nom(el){
    var t = (el.innerText || el.textContent || '').replace(/\s+/g,' ').trim();
    if(!t) t = el.getAttribute('aria-label') || el.title || el.id || '';
    var oc = (el.getAttribute('onclick') || '').split('(')[0].trim();
    return (t.slice(0,40) || '(icone)') + (oc ? ' ['+oc+']' : '');
  }
  function cliquables(racine){
    var sel = 'button, [onclick], a[href], .level-card, .surah-row, .juz-btn, .mode-tab, .option-btn, input[type=checkbox], select';
    var liste = Array.prototype.slice.call(racine.querySelectorAll(sel)).filter(visible);
    // garder l'element le plus exterieur quand un bouton est dans un autre element cliquable
    return liste.filter(function(el){ return !liste.some(function(o){ return o !== el && o.contains(el) && o.tagName === 'BUTTON'; }); });
  }
  var INTERDITS = [
    [/loginWithGoogle|auth-google|signInWithGoogle/, 'connexion Google : a tester avec le vrai fichier Firebase iOS'],
    [/loginWithPseudo|createDuel|acceptDuel|declineDuel|rematchDuel|startOnlineGame/, 'ecrit dans la vraie base Firebase (compte ou duel)'],
    [/deleteMyAccount|logoutUser/, 'compte : suppression ou deconnexion'],
    [/IqraPrayer\.(enable|test)|prayerOn|prayerTest|changeExactNotificationSetting/, 'demande l\'autorisation des notifications iOS (a toucher sur un vrai iPhone)'],
    [/NativeAds\.privacyOptions/, 'fenetre de consentement pub de Google'],
    [/installApp|dismissInstall|exportValidation/, 'fonction de la version web, pas de l\'appli']
  ];
  function interdit(el){
    var oc = (el.getAttribute('onclick') || '') + ' ' + (el.id || '') + ' ' + (el.className && el.className.baseVal === undefined ? el.className : '');
    for(var i = 0; i < INTERDITS.length; i++) if(INTERDITS[i][0].test(oc)) return INTERDITS[i][1];
    if(/watchAd|offerRewardLife|hintWatchAd|noLivesWatchAd|stageAdThen|watchAdForStars/.test(oc) && !(remplaces['AdMob.showRewardVideoAd'] && remplaces['AdMob.showInterstitial'])) return 'affiche une vraie pub plein ecran';
    if(/share|Share/.test(oc) && !remplaces['Share.share']) return 'ouvre la feuille de partage iOS';
    return null;
  }
  function fenetresOuvertes(){
    return Array.prototype.filter.call(document.querySelectorAll('body *'), function(el){
      if(el === bandeau) return false;
      var s = getComputedStyle(el); if(s.position !== 'fixed') return false;
      var z = parseInt(s.zIndex, 10); if(!(z >= 50)) return false;
      var r = el.getBoundingClientRect(); if(r.width < innerWidth * 0.6 || r.height < innerHeight * 0.3) return false;
      return visible(el) && !/homeBar|topbar/.test(el.id + ' ' + el.className);
    });
  }
  var FERMETURES = ['closeShop','closeAbout','closeContact','closePrivacy','closePrayerPanel','closeProfile','hideProfileModal','closeAvatarPicker','closeBadgeInfo','closeHintInfo','closeNoLivesCard','closeDuelResult','closeInterstitiel','closeSidebar','closeIntro','hideAuthOverlay','closeStreakInfo','hideLoading'];
  function toutFermer(){
    FERMETURES.forEach(function(f){ try{ if(typeof window[f] === 'function') window[f](); }catch(e){} });
    fenetresOuvertes().forEach(function(f){
      var b = Array.prototype.find.call(f.querySelectorAll('button, [onclick]'), function(x){ return visible(x) && /إغلاق|×|✕|رجوع|close|إلغاء|لاحقاً|ليس الآن/i.test((x.innerText||'') + (x.getAttribute('onclick')||'')); });
      if(b){ try{ b.click(); }catch(e){} }
      else { f.style.display = 'none'; probleme('Fenetre '+(f.id||f.className), 'reste ouverte sans bouton pour la fermer', ''); }
    });
  }
  function signature(){
    return [document.body.innerText.length, fenetresOuvertes().length, window.currentPage, (document.scrollingElement||document.body).scrollTop, document.body.className].join('|');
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
    var conteneur = el === document.scrollingElement;
    var max = el.scrollHeight - el.clientHeight; if(max < 40) return;
    if(!conteneur){ var oy = getComputedStyle(el).overflowY; if(oy !== 'auto' && oy !== 'scroll') return; }
    legende(ou + ' : defilement vers le bas');
    var avant = el.scrollTop;
    for(var i = 1; i <= 12; i++){ el.scrollTop = Math.round(max * i / 12); await delai(140); }
    var bas = el.scrollTop;
    await delai(600);
    for(var j = 11; j >= 0; j--){ el.scrollTop = Math.round(max * j / 12); await delai(70); }
    var ok = bas > avant + 30;
    ETAPES.push({ou:ou, element:'defilement', resultat: ok ? 'OK ('+Math.round(max)+' px de contenu en plus)' : 'BLOQUE'});
    if(!ok) probleme(ou, 'le defilement ne descend pas', 'contenu '+el.scrollHeight+' px, visible '+el.clientHeight+' px');
  }
  async function defilerTout(racine, ou){
    if(racine === document.body){ await defiler(document.scrollingElement, ou); }
    var zones = Array.prototype.filter.call(racine.querySelectorAll('*'), function(el){
      if(!visible(el)) return false; var oy = getComputedStyle(el).overflowY;
      return (oy === 'auto' || oy === 'scroll') && el.scrollHeight - el.clientHeight > 40;
    }).slice(0, 4);
    for(var i = 0; i < zones.length; i++) await defiler(zones[i], ou + ' (zone ' + (zones[i].id || zones[i].className.split(' ')[0] || i+1) + ')');
  }

  /* --- Toucher un element et noter ce qui se passe --- */
  var dejaVus = new Set();
  var LIMITE_MS = 20*60*1000;
  async function toucher(el, ou, profondeur, retour){
    var n = nom(el), cle = ou + '|' + n;
    if(Date.now() - t0 > LIMITE_MS){ NON_CLIQUES.push({ou:ou, element:n, raison:'temps de test depasse'}); return; }
    if(dejaVus.has(cle)) return; dejaVus.add(cle);
    var raison = interdit(el);
    if(raison){ NON_CLIQUES.push({ou:ou, element:n, raison:raison}); return; }
    legende(ou + ' > ' + n);
    var contour = el.style.outline; el.style.outline = '3px solid #ff3b30';
    await delai(450);
    el.style.outline = contour;
    var avant = signature(), fenAvant = fenetresOuvertes(), nbErr = erreurs.length, nbEvt = EVENEMENTS.length;
    try{ if(el.tagName === 'SELECT'){ if(el.options.length > 1){ el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', {bubbles:true})); } } else el.click(); }
    catch(e){ erreurs.push('Exception au clic : ' + e.message); }
    await delai(1300);
    var nouvelles = fenetresOuvertes().filter(function(f){ return fenAvant.indexOf(f) < 0; });
    var effet = [];
    if(nouvelles.length) effet.push('ouvre ' + nouvelles.map(function(f){ return f.id || f.className.split(' ')[0]; }).join(', '));
    if(EVENEMENTS.length > nbEvt) effet.push(EVENEMENTS.slice(nbEvt).join(' / '));
    if(!effet.length && signature() !== avant) effet.push('l\'ecran change');
    var errs = erreurs.slice(nbErr);
    if(errs.length) probleme(ou + ' > ' + n, 'erreur au toucher', errs.join(' | '));
    var etape = {ou:ou, element:n, resultat: errs.length ? 'ERREUR' : (effet.length ? 'OK' : 'aucun effet visible'), effet: effet.join(' ; ')};
    ETAPES.push(etape); log(etape);
    if(nouvelles.length && profondeur < 1){
      for(var k = 0; k < nouvelles.length; k++){
        var f = nouvelles[k], fn = ou + ' > ' + (f.id || 'fenetre');
        await defilerTout(f, fn);
        var bs = cliquables(f);
        for(var b = 0; b < bs.length; b++){
          if(!visible(bs[b]) || !visible(f)) continue;
          if(/إغلاق|×|✕|close/i.test((bs[b].innerText||'') + (bs[b].getAttribute('onclick')||''))) continue; // la fermeture est testee a la fin
          await toucher(bs[b], fn, profondeur + 1, function(){ if(!visible(f)) { try{ el.click(); }catch(e){} } });
        }
        var fermer = Array.prototype.find.call(f.querySelectorAll('button, [onclick]'), function(x){ return visible(x) && /إغلاق|×|✕|close|رجوع/i.test((x.innerText||'') + (x.getAttribute('onclick')||'')); });
        if(fermer && visible(f)){
          legende(fn + ' > fermer');
          fermer.click(); await delai(900);
          ETAPES.push({ou:fn, element:'bouton fermer ('+nom(fermer)+')', resultat: visible(f) ? 'ERREUR' : 'OK', effet: visible(f) ? 'la fenetre reste ouverte' : 'fenetre fermee'});
          if(visible(f)) probleme(fn, 'le bouton fermer ne ferme pas la fenetre', nom(fermer));
        }
      }
    }
    toutFermer(); await delai(300);
    if(retour) { try{ await retour(); }catch(e){} await delai(500); }
  }

  async function balayer(racine, ou, retour){
    controleAffichage(ou);
    await defilerTout(racine, ou);
    var liste = cliquables(racine);
    log({balayage:ou, boutons:liste.length});
    for(var i = 0; i < liste.length; i++){
      var el = liste[i];
      if(!visible(el)){ if(retour){ await retour(); } if(!visible(el)) continue; }
      await toucher(el, ou, 0, retour);
    }
  }
  function aller(p){ try{ toutFermer(); window.goPage(p); }catch(e){ erreurs.push('goPage('+p+') : '+e.message); } return delai(1200); }

  /* --- Partie complete : repondre aux 20 questions d'une etape --- */
  async function partieComplete(){
    legende('Partie complete : etape 1, 20 questions');
    try{ toutFermer(); window.goPage(2); await delai(800); window.startFirstStage ? startFirstStage() : startGame(); }catch(e){ probleme('Partie', 'lancement impossible', e.message); return; }
    var repondu = 0, nbErr = erreurs.length;
    for(var q = 0; q < 30; q++){
      await delai(2200);
      var opts = Array.prototype.filter.call(document.querySelectorAll('.option-btn'), function(b){ return visible(b) && !b.disabled; });
      if(!opts.length){
        var suite = Array.prototype.find.call(document.querySelectorAll('.next-btn, .start-btn, .retry-btn'), visible);
        if(suite && q < 29 && repondu < 20){ legende('Partie : ' + nom(suite)); suite.click(); continue; }
        break;
      }
      // repondre juste la plupart du temps, faux une fois sur cinq pour voir les vies
      var bonne = -1;
      try{ var Q = G && G.qs && G.qs[G.idx !== undefined ? G.idx : G.i]; if(Q){ opts.forEach(function(b, i){ if(b.textContent.trim() === String(Q.answer || Q.correct || '').trim()) bonne = i; }); } }catch(e){}
      var choix = (q % 5 === 4 || bonne < 0) ? (q % opts.length) : bonne;
      legende('Partie : question ' + (repondu + 1));
      opts[choix].click(); repondu++;
      await delai(1500);
      var n = Array.prototype.find.call(document.querySelectorAll('.next-btn'), visible);
      if(n) n.click();
      var fen = fenetresOuvertes();
      if(fen.length){ legende('Partie : fenetre ' + (fen[0].id || '')); await delai(2500); await balayer(fen[0], 'Partie > fenetre ' + (fen[0].id || fen[0].className.split(' ')[0])); }
    }
    var errs = erreurs.slice(nbErr);
    ETAPES.push({ou:'Partie complete', element:repondu+' reponses', resultat: errs.length ? 'ERREUR' : 'OK', effet:''});
    if(errs.length) probleme('Partie complete', 'erreurs pendant la partie', errs.slice(0,5).join(' | '));
    await delai(3000);
    await balayer(document.body, 'Fin de partie (ecran resultat)', function(){ });
  }

  async function lancer(){
    remplacer('Share', 'share');
    remplacer('AdMob', 'showInterstitial');
    remplacer('AdMob', 'showRewardVideoAd', {type:'reward', amount:1});
    remplacer('AdMob', 'showBanner');
    log({remplaces:remplaces});
    legende('Debut de la visite');
    await delai(1500);

    var PAGES = [[2,'Page مسابقة'],[0,'Page قراءة'],[1,'Page تدريب'],[3,'Page حسابي']];
    for(var i = 0; i < PAGES.length; i++){
      var p = PAGES[i][0];
      await aller(p);
      var page = document.getElementById(['pageLecture','pageEntrainement','pageJeu','pageClassement'][p]);
      if(!page || !visible(page)){ probleme(PAGES[i][1], 'la page ne s\'affiche pas', ''); continue; }
      await balayer(page, PAGES[i][1], (function(pp){ return function(){ return aller(pp); }; })(p));
    }
    // Barre du haut et barre du bas
    await aller(2);
    var haut = document.querySelector('.topbar'); if(haut) await balayer(haut, 'Barre du haut', function(){ return aller(2); });
    var bas = document.getElementById('homeBar'); if(bas) await balayer(bas, 'Barre du bas', function(){ return aller(2); });
    // Menu lateral
    var ouvrirMenu = function(){ toutFermer(); try{ openSidebar(); }catch(e){} return delai(900); };
    await ouvrirMenu();
    var menu = document.getElementById('sidebar');
    if(menu && visible(menu)) await balayer(menu, 'Menu lateral', ouvrirMenu); else probleme('Menu lateral', 'ne s\'ouvre pas', '');
    // Theme jour / nuit
    legende('Mode jour'); try{ toggleTheme(); }catch(e){ probleme('Theme', 'erreur', e.message); }
    await delai(2500); await aller(2); await aller(3);
    legende('Retour au mode nuit'); try{ toggleTheme(); }catch(e){} await delai(1500);
    // Partie complete
    await partieComplete();

    toutFermer();
    var fin = {duree_s: Math.round((Date.now()-t0)/1000), boutons_testes: ETAPES.length, problemes: PROBLEMES, non_cliques: NON_CLIQUES, etapes: ETAPES, remplaces: remplaces};
    legende('Fin : ' + ETAPES.length + ' essais, ' + PROBLEMES.length + ' problemes');
    try{ await Capacitor.Plugins.Filesystem.writeFile({path:'visite-iqra.json', data:JSON.stringify(fin), directory:'DOCUMENTS', encoding:'utf8'}); }catch(e){ log('ecriture fichier : '+e); }
    console.log('[VISITE-IQRA-FIN] ' + JSON.stringify({duree_s:fin.duree_s, boutons_testes:fin.boutons_testes, problemes:PROBLEMES.length}));
  }
  window.addEventListener('iqra-selftest-fin', function(){ setTimeout(lancer, 2000); });
})();
