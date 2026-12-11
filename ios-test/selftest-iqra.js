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
  async function essai(nom, fn){ try{ var d = await fn(); ok(nom, d); }catch(e){ ko(nom, e); } }
  var P = function(n){ return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins[n]; };

  async function lancer(){
    await delai(9000); // laisser l'appli demarrer (ecran d'accueil, pubs, consentement)
    await essai('Plateforme iOS native', async function(){
      var p = Capacitor.getPlatform(); if(p !== 'ios') throw new Error('plateforme = '+p); return 'ios, IS_NATIVE='+window.IS_NATIVE; });
    await essai('Modules natifs (9)', async function(){
      var noms = ['App','SplashScreen','AdMob','FirebaseAuthentication','LocalNotifications','Geolocation','Share','Filesystem','FirebaseAnalytics'];
      var manquants = noms.filter(function(n){ return !Capacitor.isPluginAvailable(n); });
      if(manquants.length) throw new Error('manquants : '+manquants.join(', ')); return noms.length+' modules presents'; });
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
      var s = await avecLimite(db.ref('config/adsOn').once('value'), 15000);
      return 'base joignable, config/adsOn = '+JSON.stringify(s.val()); });
    var loc = null;
    await essai('Localisation', async function(){
      var pos = await avecLimite(P('Geolocation').getCurrentPosition({timeout:10000}), 15000);
      loc = {lat:pos.coords.latitude, lng:pos.coords.longitude};
      return loc.lat.toFixed(3)+', '+loc.lng.toFixed(3); });
    await essai('Horaires de priere (Adhan)', async function(){
      var np = nextPrayer(loc || {lat:36.8065, lng:10.1815});
      return 'prochaine priere : '+np.key+' a '+np.t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); });
    await essai('Notifications : autorisation', async function(){
      var p = await P('LocalNotifications').checkPermissions(); return 'etat = '+p.display; });
    await essai('Notifications de priere programmees', async function(){
      var LN = P('LocalNotifications');
      refreshPrayerNotifications._force = true; refreshPrayerNotifications();
      await delai(6000);
      var pend = await LN.getPending();
      var n = (pend && pend.notifications || []).length;
      if(!n) throw new Error('aucune notification programmee');
      return n+' rappels programmes (5 min avant chaque adhan)'; });
    await essai('Pub interstitielle (test Google)', async function(){
      await avecLimite(P('AdMob').prepareInterstitial({adId:'ca-app-pub-3940256099942544/4411468910', isTesting:true}), 30000);
      return 'pub chargee'; });
    await essai('Pub video recompensee (test Google)', async function(){
      await avecLimite(P('AdMob').prepareRewardVideoAd({adId:'ca-app-pub-3940256099942544/1712485313', isTesting:true}), 30000);
      return 'pub chargee'; });
    await essai('Etoiles', async function(){
      var s0 = stars; addStars(5); var s1 = stars; stars = s0; saveEconomy(); updateStarsUI();
      if(s1 !== s0+5) throw new Error('compte faux'); return 'ajout et sauvegarde OK ('+s0+' -> '+s1+' -> '+s0+')'; });
    await essai('Boutique', async function(){
      showShop(); await delai(800);
      var vis = getComputedStyle(document.getElementById('shopModal')).display;
      closeShop(); if(vis === 'none') throw new Error('la boutique ne s\'ouvre pas'); return 'ouverture et fermeture OK'; });
    await essai('Ligue hebdomadaire', async function(){
      var w = weekId(); var t = leagueTier(0); return 'semaine '+w+', palier '+(t && (t.name||t.icon)); });
    await essai('Partage (duel WhatsApp)', async function(){
      var c = await P('Share').canShare(); if(!c || !c.value) throw new Error('partage indisponible');
      return 'feuille de partage disponible ; lien = '+APP_LINK; });
    await essai('Stockage local', async function(){
      localStorage.setItem('iqra_selftest', '1'); if(localStorage.getItem('iqra_selftest')!=='1') throw new Error('echec'); localStorage.removeItem('iqra_selftest'); return 'OK'; });
    await essai('Connexion Google (module)', async function(){
      if(typeof P('FirebaseAuthentication').signInWithGoogle !== 'function') throw new Error('fonction absente');
      return 'module present (test complet avec le vrai fichier Firebase iOS)'; });
    await essai('Lancement d\'une partie (quiz)', async function(){
      startGame(); await delai(2500);
      if(!G || !G.qs || !G.qs.length) throw new Error('aucune question chargee'); return 'partie lancee, '+G.qs.length+' questions dans le paquet'; });

    var fin = {total:R.length, reussis:R.filter(function(x){return x.ok;}).length, duree_s:Math.round((Date.now()-t0)/1000), resultats:R};
    console.log('[TEST-IQRA-FIN] ' + JSON.stringify(fin));
    try{ await P('Filesystem').writeFile({path:'test-iqra.json', data:JSON.stringify(fin), directory:'DOCUMENTS', encoding:'utf8'}); }catch(e){ console.log('[TEST-IQRA] ecriture fichier : '+e); }
  }
  if(document.readyState === 'complete') lancer(); else window.addEventListener('load', lancer);
})();
