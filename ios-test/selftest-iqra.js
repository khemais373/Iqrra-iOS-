/* Auto-test Iqra iOS — injecte UNIQUEMENT dans la compilation de test du simulateur
   (jamais dans l'appli publiee). N'ecrit rien dans la base Firebase : lectures seulement. */
(function(){
  var R = [];
  var t0 = Date.now();
  function log(o){ try{ console.log('[TEST-IQRA] ' + JSON.stringify(o)); }catch(e){} }
  function ok(nom, detail){ R.push({nom:nom, ok:true, detail:String(detail||'')}); log(R[R.length-1]); }
  function ko(nom, detail){ R.push({nom:nom, ok:false, detail:String(detail&&detail.message||detail||'')}); log(R[R.length-1]); }
  function delai(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function avecLimite(p, ms){ return Promise.race([p, delai(ms).then(function(){ throw new Error('delai depasse ('+ms/1000+' s)'); })]); }
  function nv(nom, detail){ R.push({nom:nom, ok:null, detail:String(detail||'')}); log(R[R.length-1]); }
  function NonVerifiable(m){ this.message = m; }
  async function essai(nom, fn){ try{ var d = await fn(); ok(nom, d); }catch(e){ if(e instanceof NonVerifiable) nv(nom, e.message); else ko(nom, e); } }
  async function notifAccordee(){ var p = await P('LocalNotifications').checkPermissions(); return p.display === 'granted'; }
  async function deuxEssais(fn){ try{ return await fn(); }catch(e){ await delai(5000); return await fn(); } }
  var P = function(n){ return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins[n]; };

  async function lancer(){
    await delai(9000); // laisser l'appli demarrer (ecran d'accueil, pubs, consentement)
    // Attendre que la video ait commence (le Mac de test depose go-video.txt), pour que tout soit filme
    for(var w = 0; w < 150; w++){
      try{ await P('Filesystem').readFile({path:'go-video.txt', directory:'DOCUMENTS', encoding:'utf8'}); break; }catch(e){ await delai(2000); }
    }
    log({depart_apres_attente_video_s: w*2});
    await delai(3000);
    // Visite filmee : comme un nouveau joueur, toucher "ابدأ الآن" puis repondre a 2 questions
    function visibles(sel){ return Array.prototype.filter.call(document.querySelectorAll(sel), function(b){ return b.offsetParent !== null && !b.disabled; }); }
    await essai('Premier lancement : bouton ابدأ الآن et 2 questions', async function(){
      await delai(3000);
      var b = document.querySelector('#introOverlay .start-btn');
      if(b && b.offsetParent !== null) b.click(); else startFirstStage();
      var rep = 0;
      for(var q=0; q<2; q++){
        await delai(5000);
        var opts = visibles('.option-btn'); if(!opts.length) break;
        opts[q % opts.length].click(); rep++;
        await delai(3500);
        var n = visibles('.next-btn'); if(n.length) n[0].click();
      }
      await delai(3000);
      if(!rep) throw new Error('aucune question affichee apres ابدأ الآن');
      return rep+' reponses donnees sur l\'ecran du quiz'; });
    await essai('Plateforme iOS native', async function(){
      var p = Capacitor.getPlatform(); if(p !== 'ios') throw new Error('plateforme = '+p); return 'ios, IS_NATIVE='+window.IS_NATIVE; });
    await essai('Modules natifs (10, sans AdMob)', async function(){
      var noms = ['App','SplashScreen','FirebaseAuthentication','LocalNotifications','Geolocation','Share','Filesystem','FirebaseAnalytics','StatusBar','Haptics'];
      var manquants = noms.filter(function(n){ return !Capacitor.isPluginAvailable(n); });
      if(manquants.length) throw new Error('manquants : '+manquants.join(', '));
      if(Capacitor.isPluginAvailable('AdMob')) throw new Error('AdMob est encore dans la version iPhone');
      return noms.length+' modules presents, AdMob absent'; });
    await essai('Questions fixes', async function(){
      var n = questions.easy.length + questions.medium.length + questions.hard.length;
      if(n < 150) throw new Error(n+' questions seulement'); return n+' questions (facile '+questions.easy.length+', moyen '+questions.medium.length+', difficile '+questions.hard.length+')'; });
    await essai('API Coran (alquran.cloud)', async function(){
      var r = await avecLimite(fetch('https://api.alquran.cloud/v1/ayah/2:255'), 15000);
      var j = await r.json(); if(!j || j.code !== 200) throw new Error('reponse '+(j&&j.code)); return 'verset 2:255 recu'; });
    await essai('Generateur infini de questions', async function(){
      var qs = await avecLimite(generateInfiniteQuestions('easy', 3), 30000);
      if(!qs || !qs.length) throw new Error('aucune question generee'); return qs.length+' questions generees (facile)'; });
    await essai('Firebase (connexion a la base)', async function(){
      if(!window.firebase || !firebase.apps.length) throw new Error('Firebase non initialise');
      var db = firebase.database();
      await avecLimite(new Promise(function(res){ db.ref('.info/connected').on('value', function(s){ if(s.val()===true) res(); }); }), 20000);
      try{ var s = await avecLimite(db.ref('config/adsOn').once('value'), 15000); return 'base joignable, config/adsOn = '+JSON.stringify(s.val()); }
      catch(e){ if((String(e && e.code)+' '+String(e && e.message)).toLowerCase().indexOf('permission')>=0) return 'base joignable (lecture reservee aux joueurs connectes, normal)'; throw e; } });
    var loc = null;
    await essai('Localisation', async function(){
      var pos = await avecLimite(P('Geolocation').getCurrentPosition({timeout:10000}), 15000);
      loc = {lat:pos.coords.latitude, lng:pos.coords.longitude};
      return loc.lat.toFixed(3)+', '+loc.lng.toFixed(3); });
    await essai('Horaires de priere (Adhan)', async function(){
      showPrayerPanel(); await delai(4000);
      var txt = (document.getElementById('prayerPanelBody')||{}).innerText || '';
      closePrayerPanel();
      var h = txt.match(/\d{2}:\d{2}/g) || [];
      if(h.length < 5) throw new Error('horaires introuvables dans le panneau');
      var tz = ''; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(e){}
      if(tz === 'Africa/Tunis' && h[1].slice(0,2) !== '12') throw new Error('dhuhr a '+h[1]+' pour Tunis, attendu vers 12 h ('+h.slice(0,5).join(' ')+')');
      return '5 horaires affiches ('+tz+') : '+h.slice(0,5).join(' '); });
    await essai('Notifications : autorisation', async function(){
      var p = await P('LocalNotifications').checkPermissions(); return 'etat = '+p.display; });
    await essai('Notifications : programmation native', async function(){
      var LN = P('LocalNotifications');
      if(!(await notifAccordee())) throw new NonVerifiable('iOS demande d\'abord l\'autorisation au joueur ; personne ne peut toucher Autoriser sur le simulateur : a verifier sur un iPhone');
      await avecLimite(LN.schedule({notifications:[{id:99001, title:'اقرأ — اختبار', body:'اختبار', schedule:{at:new Date(Date.now()+3600e3)}}]}), 15000);
      var pend = await LN.getPending(); var n = (pend.notifications||[]).filter(function(x){return x.id==99001;}).length;
      await LN.cancel({notifications:[{id:99001}]});
      if(!n) throw new Error('notification non enregistree'); return 'rappel programme puis annule'; });
    await essai('Aucune pub sur iPhone', async function(){
      if(typeof adsOn === 'function' && adsOn()) throw new Error('les pubs sont allumees');
      if(window.NativeAds && NativeAds.plugin && NativeAds.plugin()) throw new Error('module de pub present');
      return 'pubs eteintes, aucun module de pub'; });
    await essai('Etoiles', async function(){
      var s0 = stars; addStars(5); var s1 = stars; stars = s0; saveEconomy(); updateStarsUI();
      if(s1 !== s0+5) throw new Error('compte faux'); return 'ajout et sauvegarde OK ('+s0+' -> '+s1+' -> '+s0+')'; });
    await essai('Boutique', async function(){
      showShop(); await delai(4000);
      var vis = getComputedStyle(document.getElementById('shopModal')).display;
      closeShop(); if(vis === 'none') throw new Error('la boutique ne s\'ouvre pas'); return 'ouverture et fermeture OK'; });
    await essai('Ligue hebdomadaire', async function(){
      var w = weekId(); var t = leagueTier(0); return 'semaine '+w+', palier '+(t && (t.name||t.icon)); });
    await essai('Cartes de niveau visibles au retour sur l\'accueil', async function(){
      for(var k=0;k<3;k++){ goPage(3); await delai(900); goPage(2); await delai(1500);
        var cs = Array.prototype.filter.call(document.querySelectorAll('.level-card'), function(c){ return c.offsetParent !== null; });
        if(!cs.length) throw new Error('aucune carte'); 
        cs.forEach(function(c){ if(+getComputedStyle(c).opacity < .99) throw new Error('carte transparente'); }); }
      return cs.length+' cartes, 3 allers-retours'; });
    await essai('Mise en page (360 de large)', async function(){
      var sonde = document.createElement('div'); sonde.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden';
      document.body.appendChild(sonde); var envHaut = sonde.getBoundingClientRect().height; sonde.remove();
      var k = screen.width / window.innerWidth; // points de l'ecran par pixel de la page
      var sat = parseFloat(getComputedStyle(document.querySelector('.topbar')).paddingTop) || 0;
      var barre = document.querySelector('.topbar').getBoundingClientRect().height;
      var bas = document.getElementById('homeBar'); var bb = bas ? parseFloat(getComputedStyle(bas).paddingBottom) : 0;
      var d = 'largeur '+window.innerWidth+' px ; encoche '+Math.round(envHaut*10)/10+' pt, marge haute '+Math.round(sat*10)/10+' px = '+Math.round(sat*k*10)/10+' pt ; barre '+Math.round(barre)+' px = '+Math.round(barre*k)+' pt ; marge basse '+Math.round(bb*k)+' pt';
      if(sat*k < envHaut - 1) throw new Error('la barre passe sous l\'encoche : '+d);
      if(sat*k > envHaut + 3) throw new Error('marge de l\'encoche encore trop grande : '+d);
      return d; });
    await essai('Ecran de demarrage ferme des que l\'accueil est pret', async function(){
      if(!window.__splashHiddenAt) throw new Error('jamais ferme par l\'appli');
      return 'ferme a '+(window.__splashHiddenAt/1000).toFixed(1)+' s apres le debut du chargement de la page'; });
    async function capture(nom){
      var FS = P('Filesystem'), fait = 'capture-faite-'+nom+'.txt';
      try{ await FS.deleteFile({path:fait, directory:'DOCUMENTS'}); }catch(e){}
      await FS.writeFile({path:'demande-capture-'+nom+'.txt', data:'1', directory:'DOCUMENTS', encoding:'utf8'});
      // 60 s : sur le Mac de test, une capture met parfois plus de 25 s
      for(var i=0;i<60;i++){ try{ await FS.readFile({path:fait, directory:'DOCUMENTS', encoding:'utf8'}); return true; }catch(e){ await delai(1000); } }
      return false;
    }
    await essai('Captures mode nuit et mode jour', async function(){
      var faites = [], ecrans = [['accueil',2],['lecture',0],['entrainement',1],['profil',3]];
      // Carte de rappel de priere (premier lancement) : cachee pendant les captures puis remise, pour que la visite la teste
      var carte = document.getElementById('prayerOptIn'); if(carte) carte.style.visibility = 'hidden';
      if(document.body.classList.contains('light')) toggleTheme();
      goPage(2); window.scrollTo(0,0); await delai(2500); if(await capture('accueil-nuit')) faites.push('accueil-nuit');
      toggleTheme(); await delai(1500);
      // Avant/apres du mode jour : la classe iqra-avant (test seulement) remet les titres d'avant la retouche
      document.documentElement.classList.add('iqra-avant');
      for(var a=0;a<2;a++){ goPage(a ? 3 : 2); window.scrollTo(0,0); await delai(2500); var na = (a ? 'profil' : 'accueil')+'-jour-avant'; if(await capture(na)) faites.push(na); }
      document.documentElement.classList.remove('iqra-avant'); await delai(800);
      for(var e=0;e<ecrans.length;e++){ goPage(ecrans[e][1]); window.scrollTo(0,0); await delai(2500); if(await capture(ecrans[e][0]+'-jour')) faites.push(ecrans[e][0]+'-jour'); }
      var titre = document.querySelector('#pageJeu .page-title'); goPage(2); await delai(800);
      var cs = getComputedStyle(titre); var info = 'titre jour : filtre '+cs.filter.slice(0,60);
      toggleTheme(); goPage(2); await delai(1500);
      if(carte && carte.isConnected) carte.style.visibility = '';
      if(!faites.length) throw new Error('aucune capture prise (le Mac de test n\'a pas repondu)');
      return faites.length+' captures ('+faites.join(', ')+') ; '+info; });
    await essai('Aucun renvoi vers le Play Store', async function(){
      if(APP_LINK.indexOf('play.google') >= 0) throw new Error(APP_LINK); return APP_LINK; });
    await essai('Partage (duel WhatsApp)', async function(){
      var c = await P('Share').canShare(); if(!c || !c.value) throw new Error('partage indisponible');
      return 'feuille de partage disponible ; lien = '+APP_LINK; });
    await essai('Stockage local', async function(){
      localStorage.setItem('iqra_selftest', '1'); if(localStorage.getItem('iqra_selftest')!=='1') throw new Error('echec'); localStorage.removeItem('iqra_selftest'); return 'OK'; });
    await essai('Connexion Apple (bouton et module)', async function(){
      if(typeof P('FirebaseAuthentication').signInWithApple !== 'function') throw new Error('fonction absente');
      var b = document.querySelector('#authOverlay .auth-apple-btn'), g = document.querySelector('#authOverlay .auth-google-btn:not(.auth-apple-btn)');
      showAuthOverlay(); await delai(1500);
      var vb = b && b.offsetParent !== null, rb = b && b.getBoundingClientRect(), rg = g && g.getBoundingClientRect();
      var cap = await capture('connexion'); hideAuthOverlay();
      if(!vb) throw new Error('bouton Apple invisible');
      if(Math.abs(rb.width - rg.width) > 2 || Math.abs(rb.height - rg.height) > 2) throw new Error('bouton Apple pas a la taille de Google ('+Math.round(rb.width)+'x'+Math.round(rb.height)+' contre '+Math.round(rg.width)+'x'+Math.round(rg.height)+')');
      return 'bouton visible, meme taille que Google ('+Math.round(rb.width)+'x'+Math.round(rb.height)+')'+(cap?', capture prise':'')+' ; vrai essai sur iPhone avec le compte Apple'; });
    await essai('Textes Android caches sur iPhone', async function(){
      var vus = [];
      [['#privacyModal', /AdMob|partner-sites/], ['body', /البطارية ← «بدون قيود»/]].forEach(function(x){
        // fenetre fermee : innerText rend aussi les textes caches, donc on l'ouvre le temps du controle
        var r = document.querySelector(x[0]); if(!r) return; var d = r.style.display; if(r !== document.body) r.style.display = 'block';
        if(x[1].test(r.innerText||'')) vus.push(x[0]); if(r !== document.body) r.style.display = d; });
      if(vus.length) throw new Error('encore visible dans : '+vus.join(', '));
      return 'politique sans AdMob, conseil batterie Android masque'; });
    await essai('Connexion Google (module)', async function(){
      if(typeof P('FirebaseAuthentication').signInWithGoogle !== 'function') throw new Error('fonction absente');
      return 'module present (test complet avec le vrai fichier Firebase iOS)'; });
    await essai('Aucun joueur invente dans le classement', async function(){
      var n = seedPlayers().length; if(n) throw new Error(n+' joueurs inventes'); return 'aucun'; });
    await essai('Ecriture : mots justes acceptes sans hamza ni signes', async function(){
      var ko = [['الاعلى','الْأَعْلَى'],['الجبال','ٱلْجِبَالَ'],['الصلاة','ٱلصَّلَوٰةَ'],['العالمين','ٱلْعَٰلَمِينَ']].filter(function(x){ return !sameWordAr(x[0], x[1]); });
      if(ko.length) throw new Error('refuses : '+ko.map(function(x){ return x[0]; }).join(', '));
      if(sameWordAr('البحار','ٱلْجِبَالَ')) throw new Error('un mot faux est accepte');
      return '4 mots justes acceptes, 1 faux refuse'; });
    await essai('Mode jour : reponses en couleur, menu lisible', async function(){
      var nuit = !document.body.classList.contains('light'); if(nuit) toggleTheme();
      var r = [];
      ['option-btn','option-btn correct','option-btn wrong'].forEach(function(c){
        var b = document.createElement('button'); b.className = c; b.style.setProperty('transition', 'none', 'important'); b.style.setProperty('animation', 'none', 'important');
        document.body.appendChild(b); r.push(getComputedStyle(b).color); b.remove(); });
      await delai(600); var m = getComputedStyle(document.querySelector('#sidebar .sidebar-item-label')).color;
      if(nuit) toggleTheme();
      if(r[1] === r[0] || r[2] === r[0]) throw new Error('bonne et mauvaise reponse de la meme couleur : '+r.join(' / '));
      if(parseInt(m.match(/\d+/)[0], 10) < 180) throw new Error('titres du menu trop fonces : '+m);
      return 'juste '+r[1]+', faux '+r[2]+', menu '+m; });
    await essai('Premiere question : reponses visibles sans defiler', async function(){
      goPage(2); await startStage('easy', 1); await delai(3000);
      var bas = document.getElementById('homeBar').getBoundingClientRect().top;
      var o = Array.prototype.slice.call(document.querySelectorAll('#optionsGrid .option-btn'));
      var v = o.filter(function(x){ var c = x.getBoundingClientRect(); return c.height > 0 && c.bottom <= bas; }).length;
      clearTimer(); showGameScreen('start'); goPage(2);
      if(!o.length || v < o.length) throw new Error(v+' reponses visibles sur '+o.length);
      return v+' reponses visibles sur '+o.length; });
    /* v2.7.1 : etapes 5/10/20, cadenas du moyen et du difficile, pas de pub avant la 12e etape */
    await essai('Etapes par niveau (5, 10 et 10 questions)', async function(){
      if(stageSizeOf('easy')!==5 || stageSizeOf('medium')!==10 || stageSizeOf('hard')!==10) throw new Error('tailles : '+stageSizeOf('easy')+'/'+stageSizeOf('medium')+'/'+stageSizeOf('hard'));
      return 'facile '+stagesTotal('easy')+' etapes, moyen '+stagesTotal('medium')+', difficile '+stagesTotal('hard'); });
    await essai('Pas de pub avant la 12e etape', async function(){
      var n = stagesDoneAll(), ok = adsAllowedYet();
      if(n < ADS_FROM_STAGE && ok) throw new Error('pubs permises apres '+n+' etapes seulement');
      return n+' etape(s) finie(s) : pubs '+(ok ? 'permises' : 'bloquees')+' (a partir de '+ADS_FROM_STAGE+' etapes finies)'; });
    await essai('Etape facile complete (5 questions) et fin d\'etape', async function(){
      var carte = document.getElementById('prayerOptIn'); if(carte) carte.style.visibility = 'hidden';
      try{ clearTimer(); showGameScreen('start'); }catch(e){}
      goPage(2); var n = nextStageNum('easy'); await startStage('easy', n); await delai(2500);
      var nq = G.qs.length; if(nq !== 5) throw new Error(nq+' questions dans l\'etape');
      function bouton(t){ return Array.prototype.filter.call(document.querySelectorAll('#optionsGrid .option-btn'), function(x){ return x.textContent === t && !x.disabled; })[0]; }
      for(var k=0; k<nq; k++){
        var q = G.qs[G.idx]; var b = bouton(q.b); if(b) b.click(); await delai(900);
        if(q.t === 'fill2'){ var b2 = bouton(q.b2); if(b2) b2.click(); await delai(900); }
        var nb = document.getElementById('nextBtn'); if(nb) nb.click(); await delai(1800);
      }
      await delai(2500);
      var res = document.getElementById('stageResult'); if(!res) throw new Error('pas d\'ecran de fin d\'etape');
      await capture('fin-etape');
      var d = Progress.stageData('easy').done[n];
      res.remove(); try{ showGameScreen('start'); }catch(e){} await delai(800);
      if(carte && carte.isConnected) carte.style.visibility = '';
      return 'etape '+n+' : 5 reponses, '+(d ? d.s+' etoile(s)' : 'non reussie'); });
    await essai('Cadenas du moyen et du difficile', async function(){
      var km = levelLock('medium'), kh = levelLock('hard');
      if(km.open) throw new NonVerifiable('moyen deja ouvert sur ce simulateur ('+km.have+'/'+km.need+')');
      var carte = document.getElementById('prayerOptIn'); if(carte) carte.style.visibility = 'hidden';
      goPage(2); setGameMode('path'); window.scrollTo(0,0); renderLevelLocks(); await delai(1500);
      var ls = document.querySelector('.level-select'); if(ls) ls.scrollIntoView({block:'center'}); await delai(800);
      await capture('cadenas');
      var cm = document.querySelector(".level-select .level-card[onclick*=\"'medium'\"]"); selectLevel(cm, 'medium'); await delai(1500);
      if(!document.getElementById('levelLockCard')) throw new Error('pas de carte du cadenas');
      await capture('carte-cadenas'); closeLevelLockCard(); await delai(500);
      var ch = document.querySelector(".level-select .level-card[onclick*=\"'hard'\"]"); selectLevel(ch, 'hard'); await delai(1200);
      var goH = document.getElementById('levelLockGo'), cible = goH && goH.getAttribute('data-go'); closeLevelLockCard(); await delai(400);
      if(cible !== 'easy') throw new Error('la carte du difficile renvoie vers : '+cible+' (le moyen est ferme)');
      if(carte && carte.isConnected) carte.style.visibility = '';
      if(G.level !== 'easy') throw new Error('le niveau ferme a ete choisi : '+G.level);
      return 'moyen : '+km.have+' / '+km.need+' etoiles ; difficile : '+kh.have+' / '+kh.need+' etoiles du moyen ; la carte du difficile renvoie au facile'; });
    /* Serie demandee par Khemais le 2 janv. : passer les etapes du facile jusqu'a ouvrir le moyen, puis une etape du moyen */
    await essai('Parcours : etapes du facile jusqu\'a ouvrir le moyen', async function(){
      var carte = document.getElementById('prayerOptIn'); if(carte) carte.style.visibility = 'hidden';
      var fixes = {}; Array.prototype.forEach.call(document.querySelectorAll('.auth-overlay, .parch-card'), function(o){ if(o.id) fixes[o.id] = 1; });
      function nettoyer(){ Array.prototype.forEach.call(document.querySelectorAll('.auth-overlay'), function(o){ if(!fixes[o.id] || o.id === 'stageResult' || o.id === 'levelLockCard' || o.id === 'noLivesCard') o.remove(); }); try{ clearTimer(); showGameScreen('start'); }catch(e){} }
      function bouton(t){ return Array.prototype.filter.call(document.querySelectorAll('#optionsGrid .option-btn'), function(x){ return x.textContent === t && !x.disabled; })[0]; }
      async function jouerEtape(level){
        nettoyer(); goPage(2); var n = nextStageNum(level); await startStage(level, n); await delai(1200);
        if(document.getElementById('levelLockCard')) return {n:n, ferme:true};
        var nq = G.qs.length, rep = 0;
        for(var k=0; k<nq+2 && !document.getElementById('stageResult'); k++){
          var q = G.qs[G.idx]; if(!q) break;
          var b = bouton(q.b); if(b){ b.click(); rep++; } await delai(500);
          if(q.t === 'fill2'){ var b2 = bouton(q.b2); if(b2) b2.click(); await delai(500); }
          var nb = document.getElementById('nextBtn'); if(nb) nb.click(); await delai(700);
        }
        for(var w=0; w<10 && !document.getElementById('stageResult'); w++) await delai(500);
        var d = Progress.stageData(level).done[n];
        return {n:n, nq:nq, rep:rep, etoiles: d ? d.s : 0, fin: !!document.getElementById('stageResult')};
      }
      var t0p = Date.now(), pubA = null, etapes = 0, etoilesManq = 0, sansFin = 0, tailles = {};
      while(!levelOpen('medium') && Date.now() - t0p < 14*60*1000){
        var r = await jouerEtape('easy'); etapes++;
        tailles[r.nq] = (tailles[r.nq]||0) + 1; if(r.etoiles < 3) etoilesManq++; if(!r.fin) sansFin++;
        if(pubA === null && adsAllowedYet()) pubA = stagesDoneAll();
        if(etapes > 70) break;
      }
      nettoyer();
      var km = levelLock('medium'), kh = levelLock('hard');
      if(!km.open) throw new Error('moyen toujours ferme apres '+etapes+' etapes : '+levelStars('easy')+' / '+km.need+' etoiles');
      goPage(2); setGameMode('path'); renderLevelLocks(); var ls = document.querySelector('.level-select'); if(ls) ls.scrollIntoView({block:'center'}); await delai(1200);
      await capture('moyen-ouvert');
      var cm = document.querySelector(".level-select .level-card[onclick*=\"'medium'\"]"); selectLevel(cm, 'medium'); await delai(800);
      if(G.level !== 'medium') throw new Error('le moyen ne se choisit pas une fois ouvert');
      var rm = await jouerEtape('medium');
      if(rm.nq !== 10) throw new Error('etape du moyen : '+rm.nq+' questions');
      nettoyer();
      var ch = document.querySelector(".level-select .level-card[onclick*=\"'hard'\"]"); selectLevel(ch, 'hard'); await delai(800);
      var hardFerme = !!document.getElementById('levelLockCard'); closeLevelLockCard();
      var ce = document.querySelector(".level-select .level-card[onclick*=\"'easy'\"]"); selectLevel(ce, 'easy'); await delai(500);
      if(carte && carte.isConnected) carte.style.visibility = '';
      if(!hardFerme) throw new Error('le difficile s\'ouvre trop tot');
      if(pubA !== ADS_FROM_STAGE) throw new Error('pubs permises a partir de '+pubA+' etapes (attendu '+ADS_FROM_STAGE+')');
      return etapes+' etapes faciles en '+Math.round((Date.now()-t0p)/1000)+' s (tailles '+JSON.stringify(tailles)+', '+etoilesManq+' sans 3 etoiles, '+sansFin+' sans ecran de fin) ; '
        +levelStars('easy')+' etoiles, moyen ouvert ; pubs permises des '+pubA+' etapes finies ; etape 1 du moyen : '+rm.nq+' questions, '+rm.etoiles+' etoiles ; difficile ferme ('+kh.have+' / '+kh.need+')'; });
    /* Difficile a 10 questions : ouvert ici pour l'essai seulement (simulateur effacé a chaque essai) */
    await essai('Une etape du difficile (10 questions)', async function(){
      var carte = document.getElementById('prayerOptIn'); if(carte) carte.style.visibility = 'hidden';
      localStorage.setItem('iqra_lvl_open_hard', '1');
      try{ clearTimer(); showGameScreen('start'); }catch(e){}
      goPage(2); var n = nextStageNum('hard'); await startStage('hard', n); await delai(2500);
      var nq = G.qs.length;
      function bouton(t){ return Array.prototype.filter.call(document.querySelectorAll('#optionsGrid .option-btn'), function(x){ return x.textContent === t && !x.disabled; })[0]; }
      for(var k=0; k<nq+2 && !document.getElementById('stageResult'); k++){
        var q = G.qs[G.idx]; if(!q) break; var b = bouton(q.b); if(b) b.click(); await delai(500);
        if(q.t === 'fill2'){ var b2 = bouton(q.b2); if(b2) b2.click(); await delai(500); }
        var nb = document.getElementById('nextBtn'); if(nb) nb.click(); await delai(700);
      }
      for(var w=0; w<10 && !document.getElementById('stageResult'); w++) await delai(500);
      var fin = !!document.getElementById('stageResult'), d = Progress.stageData('hard').done[n];
      var r = document.getElementById('stageResult'); if(r) r.remove(); try{ showGameScreen('start'); }catch(e){}
      var ce = document.querySelector(".level-select .level-card[onclick*=\"'easy'\"]"); if(ce) selectLevel(ce, 'easy');
      if(carte && carte.isConnected) carte.style.visibility = '';
      if(nq !== 10) throw new Error(nq+' questions dans l\'etape du difficile');
      if(!fin) throw new Error('pas d\'ecran de fin');
      return 'etape '+n+' du difficile : 10 questions, '+(d ? d.s+' etoile(s)' : 'non reussie')+' ; '+stagesTotal('hard')+' etapes au total'; });
    await essai('Lancement d\'une partie (quiz)', async function(){
      startGame(); await delai(2500);
      if(!G || !G.qs || !G.qs.length) throw new Error('aucune question chargee'); return 'partie lancee, '+G.qs.length+' questions dans le paquet'; });

    await essai('Rappels de priere (activation par le joueur)', async function(){
      if(!(await notifAccordee())) throw new NonVerifiable('meme raison : autorisation iOS a donner sur un iPhone');
      IqraPrayer.enable(); await delai(10000);
      var pend = await P('LocalNotifications').getPending(); var n = (pend.notifications||[]).length;
      if(!n) throw new Error('aucun rappel programme : la demande d\'autorisation iOS attend une reponse (normal sur simulateur, a valider sur iPhone)');
      return n+' rappels programmes'; });

    // Captures App Store (seulement quand le Mac de test le demande : iPhone Pro Max, barre d'etat 9:41)
    var modeStore = false;
    try{ await P('Filesystem').readFile({path:'mode-store.txt', directory:'DOCUMENTS', encoding:'utf8'}); modeStore = true; }catch(e){}
    if(modeStore) await essai('Captures App Store (6,9 pouces)', async function(){
      var faites = [];
      // Ecrans propres pour l'App Store : pas de carte de rappel de priere, pas de visite ni de bandeau TEST ensuite
      window.__iqraModeStore = true;
      var carteS = document.getElementById('prayerOptIn'); if(carteS) carteS.style.display = 'none';
      // Chaque ecran en haut de page (les tests d'avant laissent des zones defilees)
      function haut(){ window.scrollTo(0,0); Array.prototype.forEach.call(document.querySelectorAll('*'), function(e){ if(e.scrollTop) e.scrollTop = 0; }); }
      // garder = laisser le defilement de l'appli (carte du parcours en bas, reponses d'une question montrees par showAnswers)
      async function cap(nom, garder){ if(!garder) haut(); await delai(2500); if(!garder){ haut(); await delai(400); } if(await capture('store-'+nom)) faites.push(nom); }
      if(document.body.classList.contains('light')) toggleTheme();
      // Pas de partie en cours laissee par les tests d'avant : retour a l'ecran de depart de la competition
      try{ clearTimer(); showGameScreen('start'); initGame(); }catch(e){}
      // Entrainement a 4 choix (le test d'ecriture laisse le mode ecrit et le clavier anglais)
      try{ var bm = document.querySelector(".train-diff-btn[onclick*=\"'mcq'\"]"); if(bm) setTrainDiff('mcq', bm); else trainDiffMode = 'mcq'; }catch(e){}
      goPage(2); setGameMode('path'); await cap('1-accueil');
      try{ openPathMode(); }catch(e){} await cap('2-parcours', true);
      goPage(0); await delai(800); try{ openSurah(1); }catch(e){} window.scrollTo(0,0); await cap('3-lecture');
      goPage(1); await delai(800); try{ if(document.activeElement) document.activeElement.blur(); startTraining(); }catch(e){} await delai(2500); try{ document.activeElement && document.activeElement.blur(); var o4 = document.getElementById('trainMcqWrap'); if(o4 && o4.scrollIntoView) o4.scrollIntoView({block:'end'}); }catch(e){} await cap('4-entrainement', true);
      goPage(2); await delai(800); try{ showPrayerPanel(); }catch(e){} await cap('5-mawaqit'); try{ closePrayerPanel(); }catch(e){}
      try{ startStage('easy', 1); }catch(e){} await delai(2500); await cap('6-question', true);
      if(faites.length < 6) throw new Error('captures prises : '+faites.join(', '));
      return faites.length+' captures : '+faites.join(', '); });

    var fin = {total:R.length, reussis:R.filter(function(x){return x.ok===true;}).length, a_verifier_sur_iphone:R.filter(function(x){return x.ok===null;}).length, duree_s:Math.round((Date.now()-t0)/1000), resultats:R};
    console.log('[TEST-IQRA-FIN] ' + JSON.stringify(fin));
    try{ await P('Filesystem').writeFile({path:'test-iqra.json', data:JSON.stringify(fin), directory:'DOCUMENTS', encoding:'utf8'}); }catch(e){ console.log('[TEST-IQRA] ecriture fichier : '+e); }
    try{ window.dispatchEvent(new Event('iqra-selftest-fin')); }catch(e){}
  }
  if(document.readyState === 'complete') lancer(); else window.addEventListener('load', lancer);
})();
