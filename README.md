# Resultats des tests iOS

Compilation : 45d3472 sur ios-2.7.0, 02/01/2027 12:24 UTC

Video de l'essai : [dernier/video-iqra.mp4](dernier/video-iqra.mp4)

## Visite complete : chaque bouton touche

**118 essais, 1 problemes trouves**, en 22 min

### Problemes trouves

- **Partie complete** : la partie ne s'est pas deroulee (0 reponses seulement)

### Boutons sans effet visible (a regarder)

- Page مسابقة > shopModal > 20 [buyShopItem]
- Page مسابقة > shopModal > 50 [buyShopItem]
- Page مسابقة > المسار [setGameMode]
- Page مسابقة > مبتدئ الفاتحة • قصار السور [selectLevel]
- Page تدريب > أكمل بالكتابة اكتب الكلمة بنفسك [setTrainDiff]
- Page تدريب > اختر الجواب 4 خيارات بدون وقت [setTrainDiff]
- Page حسابي > عالمي [switchLbTab] > المجموع الكلّي [switchLbScope]
- Page حسابي > بلدي [switchLbTab]
- Menu lateral > shopModal > 20 [buyShopItem]
- Menu lateral > shopModal > 50 [buyShopItem]

### Non touches volontairement

- Page حسابي > authOverlay > تسجيل الدخول بـ Google [loginWithGoogle] : connexion Google : a tester avec le vrai fichier Firebase iOS
- Page حسابي > authOverlay > تسجيل الدخول عبر Apple [loginWithApple] : connexion Apple : a tester sur un vrai iPhone avec le compte Apple
- Page حسابي > authOverlay > ابدأ اللعب ✦ [loginWithPseudo] : ecrirait dans la vraie base Firebase (compte ou duel)
- Menu lateral > prayerPanel > تفعيل التذكير [IqraPrayer.enable] : demande l'autorisation des notifications iOS (a toucher sur un vrai iPhone)

### Tous les essais

| Ou | Bouton | Resultat | Effet |
|---|---|---|---|
| Carte rappel de priere | لاحقاً | ok | carte fermee, rappel laisse en pause (activable dans le menu) |
| Mode nuit | Heure et batterie en haut | ok | style DARK (attendu DARK) |
| Page مسابقة (zone parchScroll) | defilement | OK | 1837 px parcourus |
| Page مسابقة | استأنف — المرحلة 43 [resumePlay] | OK | l'ecran change |
| Page مسابقة > استأنف — المرحلة 43 [resumePlay] | defilement | OK | 405 px parcourus |
| Page مسابقة > استأنف — المرحلة 43 [resumePlay] | ← خروج [confirmQuitGame] | OK | Confirmation demandee (reponse oui) : هل تريد الخروج من المسابقة؟ سيتم فقدان تقدمك الحالي. |
| Page مسابقة | 1 [showStreakInfo] | OK | l'ecran change |
| Page مسابقة | 1831 [showShop] | OK | ouvre shopModal |
| Page مسابقة > shopModal | defilement | OK | 903 px parcourus |
| Page مسابقة > shopModal | 20 [buyShopItem] | aucun effet visible |  |
| Page مسابقة > shopModal | 50 [buyShopItem] | aucun effet visible |  |
| Page مسابقة > shopModal | 80 [buyShopItem] | OK | l'ecran change |
| Page مسابقة > shopModal | fermer (إغلاق [closeShop]) | OK | fenetre fermee |
| Page مسابقة | هدف اليوم 10/10 [goPage] | OK | l'ecran change |
| Page مسابقة | المسار [setGameMode] | aucun effet visible |  |
| Page مسابقة > المسار [setGameMode] (zone parchScroll) | defilement | OK | 3557 px parcourus |
| Page مسابقة | مسابقة حرّة [setGameMode] | OK | l'ecran change |
| Page مسابقة > مسابقة حرّة [setGameMode] | defilement | OK | 420 px parcourus |
| Page مسابقة > مسابقة حرّة [setGameMode] | ابدأ المسابقة ✦ [startGame] | OK | l'ecran change |
| Page مسابقة | مبتدئ الفاتحة • قصار السور [selectLevel] | aucun effet visible |  |
| Page مسابقة | متوسط جزء عمّ • جزء تبارك [selectLevel] | OK | l'ecran change |
| Page مسابقة | متقدم البقرة • آل عمران • يس… [selectLevel] | OK | l'ecran change |
| Page قراءة | defilement | OK | 11150 px parcourus |
| Page قراءة | (icone) [goPage] | OK | l'ecran change |
| Page قراءة | 1 سورة الفاتحة مكية • 7 آية ← | OK | l'ecran change |
| Page قراءة > 1 سورة الفاتحة مكية • 7 آية ← | defilement | OK | 1200 px parcourus |
| Page قراءة > 1 سورة الفاتحة مكية • 7 آية ← | (icone) [backToList] | OK | l'ecran change |
| Page قراءة | 2 سورة البقرة مدنية • 286 آية ← | OK | l'ecran change |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | defilement | OK | 7008 px parcourus |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | (icone) [backToList] | OK | l'ecran change |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | تحميل المزيد ↓ [loadMoreVerses] | OK | l'ecran change |
| Page تدريب | defilement | OK | 200 px parcourus |
| Page تدريب | (icone) [goPage] | OK | l'ecran change |
| Page تدريب | جزء عمّ كامل — كل المستويات── مبتدئ (الأ | OK | Liste : choix سورة الفاتحة — بدون إنترنت |
| Page تدريب | أكمل بالكتابة اكتب الكلمة بنفسك [setTrainDiff] | aucun effet visible |  |
| Page تدريب | اختر الجواب 4 خيارات بدون وقت [setTrainDiff] | aucun effet visible |  |
| Page تدريب | ابدأ التدريب ✦ [startTraining] | OK | l'ecran change |
| Page تدريب > ابدأ التدريب ✦ [startTraining] | defilement | OK | 225 px parcourus |
| Page تدريب > ابدأ التدريب ✦ [startTraining] | ← خروج [if] | OK | Confirmation demandee (reponse oui) : الخروج من التدريب؟ |
| Page حسابي | defilement | OK | 3654 px parcourus |
| Page حسابي | تغيير [openAvatarPicker] | OK | ouvre avatarPickerOverlay |
| Page حسابي > avatarPickerOverlay (zone 1) | defilement | OK | 653 px parcourus |
| Page حسابي > avatarPickerOverlay | نخلة مجاني [selectAvatarId] | OK | l'ecran change |
| Page حسابي > avatarPickerOverlay | إغلاق [closeAvatarPicker] | OK | l'ecran change |
| Page حسابي | الدوري [switchLbTab] | OK | l'ecran change |
| Page حسابي | عالمي [switchLbTab] | OK | l'ecran change |
| Page حسابي > عالمي [switchLbTab] | defilement | OK | 3654 px parcourus |
| Page حسابي > عالمي [switchLbTab] | المجموع الكلّي [switchLbScope] | aucun effet visible |  |
| Page حسابي > عالمي [switchLbTab] | نقاط اليوم [switchLbScope] | OK | l'ecran change |
| Page حسابي | بلدي [switchLbTab] | aucun effet visible |  |
| Page حسابي > بلدي [switchLbTab] | defilement | OK | 3654 px parcourus |
| Page حسابي > بلدي [switchLbTab] | سجّل الآن [showAuthOverlay] | OK | ouvre authOverlay |
| Page حسابي | نتائجي [switchLbTab] | OK | l'ecran change |
| Page حسابي | تدريب حرّ — بدون وقت ولا نقاط [goPage] | OK | l'ecran change |
| Page حسابي | تغيير الصورة الشخصية [openAvatarPicker] | OK | ouvre avatarPickerOverlay |
| Page حسابي > avatarPickerOverlay (zone 1) | defilement | OK | 653 px parcourus |
| Page حسابي > avatarPickerOverlay | مسجد مجاني [selectAvatarId] | OK | l'ecran change |
| Page حسابي > avatarPickerOverlay | fermer (✕ [closeAvatarPicker]) | OK | fenetre fermee |
| Page حسابي | تسجيل الدخول بـ Google [showAuthOverlay] | OK | ouvre authOverlay |
| Page حسابي > authOverlay | defilement | OK | 4401 px parcourus |
| Page حسابي > authOverlay | اختر بلدك 🇹🇳 تونس 🇲🇦 المغرب 🇩🇿 الج | OK | Liste : choix 🇹🇳 تونس |
| Page حسابي > authOverlay | fermer (تخطي — العب بدون تسجيل [skipAuth]) | OK | fenetre fermee |
| Barre du haut | defilement | OK | 422 px parcourus |
| Barre du haut | (icone) [toggleTheme] | OK | l'ecran change |
| Barre du haut | زائر [showProfileOrLogin] | OK | ouvre profileModal |
| Barre du haut > profileModal | defilement | OK | 422 px parcourus |
| Barre du haut > profileModal | 🇹🇳 تونس ✎ [document.getElementById] | OK | l'ecran change |
| Barre du haut > profileModal | fermer (إغلاق [closeProfile]) | OK | fenetre fermee |
| Barre du haut | Menu [openSidebar] | OK | ouvre sidebar |
| Barre du haut > sidebar (zone sidebar-nav) | defilement | OK | 578 px parcourus |
| Barre du haut > sidebar | المسابقة العب وافتح الشارات [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | التدريب تدرّب بدون ضغط [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | قراءة القرآن 114 سورة — مع إنترنت [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | الترتيب / حسابي أفضل النتائج [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | مواقيت الصلاة متوقف — اضغط للتفعيل [showPrayerPanel] | OK | ouvre prayerPanel |
| Barre du haut > sidebar | المتجر نجوم وحيوات [showShop] | OK | ouvre shopModal |
| Barre du haut > sidebar | حول التطبيق الإصدار 2.7.0 [showAbout] | OK | ouvre aboutModal |
| Barre du haut > sidebar | تواصل معنا راسلنا [showContact] | OK | ouvre contactModal |
| Barre du haut > sidebar | سياسة الخصوصية Privacy Policy [showPrivacy] | OK | ouvre privacyModal |
| Barre du haut > sidebar | سياسة الخصوصية [showPrivacy] | OK | ouvre privacyModal |
| Barre du bas | defilement | OK | 422 px parcourus |
| Barre du bas | تدريب [goPage] | OK | l'ecran change |
| Barre du bas | أخطائي [openMistakes] | OK | l'ecran change |
| Barre du bas | اقرأ مسابقة [openPathMode] | OK | l'ecran change |
| Barre du bas | قراءة [goPage] | OK | l'ecran change |
| Barre du bas | حسابي [goPage] | OK | l'ecran change |
| Menu lateral (zone sidebar-nav) | defilement | OK | 578 px parcourus |
| Menu lateral | إغلاق [closeSidebar] | OK | l'ecran change |
| Menu lateral | المسابقة العب وافتح الشارات [goPage] | OK | l'ecran change |
| Menu lateral | التدريب تدرّب بدون ضغط [goPage] | OK | l'ecran change |
| Menu lateral | قراءة القرآن 114 سورة — مع إنترنت [goPage] | OK | l'ecran change |
| Menu lateral | الترتيب / حسابي أفضل النتائج [goPage] | OK | l'ecran change |
| Menu lateral | مواقيت الصلاة متوقف — اضغط للتفعيل [showPrayerPanel] | OK | ouvre prayerPanel |
| Menu lateral > prayerPanel | defilement | OK | 4401 px parcourus |
| Menu lateral > prayerPanel | fermer (✕ [closePrayerPanel]) | OK | fenetre fermee |
| Menu lateral | المتجر نجوم وحيوات [showShop] | OK | ouvre shopModal |
| Menu lateral > shopModal | defilement | OK | 4401 px parcourus |
| Menu lateral > shopModal | 20 [buyShopItem] | aucun effet visible |  |
| Menu lateral > shopModal | 50 [buyShopItem] | aucun effet visible |  |
| Menu lateral > shopModal | 80 [buyShopItem] | OK | Message affiche : المضاعف مفعّل بالفعل |
| Menu lateral > shopModal | fermer (إغلاق [closeShop]) | OK | fenetre fermee |
| Menu lateral | حول التطبيق الإصدار 2.7.0 [showAbout] | OK | ouvre aboutModal |
| Menu lateral > aboutModal | defilement | OK | 4401 px parcourus |
| Menu lateral > aboutModal | إغلاق ✕ [closeAbout] | OK | l'ecran change |
| Menu lateral | تواصل معنا راسلنا [showContact] | OK | ouvre contactModal |
| Menu lateral > contactModal | defilement | OK | 4401 px parcourus |
| Menu lateral > contactModal | fermer (إغلاق [closeContact]) | OK | fenetre fermee |
| Menu lateral | سياسة الخصوصية Privacy Policy [showPrivacy] | OK | ouvre privacyModal |
| Menu lateral > privacyModal | defilement | OK | 4401 px parcourus |
| Menu lateral > privacyModal | إغلاق ✕ [closePrivacy] | OK | l'ecran change |
| Menu lateral | سياسة الخصوصية [showPrivacy] | OK | ouvre privacyModal |
| Menu lateral > privacyModal | defilement | OK | 4401 px parcourus |
| Menu lateral > privacyModal | fermer ((icone) [closePrivacy]) | OK | fenetre fermee |
| Lecture | liste des sourates | OK | 114 sourates affichees |
| Lecture : liste des sourates | defilement | OK | 11150 px parcourus |
| Partie complete | 0 reponses (0 fausses expres) | OK | pas d'ecran de fin vu |
| Mode jour | Heure et batterie en haut | ok | style DARK (attendu DARK) |
| Retour mode nuit | Heure et batterie en haut | ok | style DARK (attendu DARK) |
## Conformite Apple de l'appli compilee (phase 2)

**18 / 18 controles reussis**

| Controle | Resultat | Detail |
|---|---|---|
| Chiffrement declare (ITSAppUsesNonExemptEncryption) | OK | false |
| Info.plist sans GADApplicationIdentifier | OK | absent |
| Info.plist sans NSUserTrackingUsageDescription | OK | absent |
| Info.plist sans SKAdNetworkItems | OK | absent |
| Texte d'autorisation de la position | OK | يستخدم التطبيق موقعك لحساب أوقات الصلاة وتذكيرك قبل الأذان. |
| Processeur exige | OK | arm64 |
| Orientation | OK | vertical seulement |
| Appareils | OK | iPhone seulement |
| Version | OK | 2.7.0 (45) |
| SDK iOS (exigence Apple : 26 depuis avril 2026) | OK | iphonesimulator26.2, Xcode 2630 |
| Manifeste de confidentialite dans l'appli | OK | suivi = False, 8 types de donnees, 2 raisons d API |
| AdMob absent de l'appli | OK | aucun fichier ni module AdMob |
| Fournisseur Apple active (copie iOS) | OK | google.com,apple.com |
| Droit Sign in with Apple (projet Xcode) | OK | App.entitlements relie a la cible |
| Code present : loginWithApple | OK | oui |
| Code present : revokeAppleToken | OK | oui |
| Code present : deleteMyAccount | OK | oui |
| Aucune cle ni certificat dans le depot ou l'appli | OK | rien trouve |

## Auto-test Iqra sur simulateur iPhone

**35 / 37 reussis**, 2 a verifier sur iPhone

| Fonction | Resultat | Detail |
|---|---|---|
| Premier lancement : bouton ابدأ الآن et 2 questions | OK | 2 reponses donnees sur l'ecran du quiz |
| Plateforme iOS native | OK | ios, IS_NATIVE=true |
| Modules natifs (10, sans AdMob) | OK | 10 modules presents, AdMob absent |
| Questions fixes | OK | 170 questions (facile 47, moyen 52, difficile 71) |
| API Coran (alquran.cloud) | OK | verset 2:255 recu |
| Generateur infini de questions | OK | 3 questions generees (facile) |
| Firebase (connexion a la base) | OK | base joignable (lecture reservee aux joueurs connectes, normal) |
| Localisation | OK | 36.806, 10.181 |
| Horaires de priere (Adhan) | OK | 5 horaires affiches (Africa/Tunis) : 06:00 12:23 14:57 17:14 18:47 |
| Notifications : autorisation | OK | etat = prompt |
| Notifications : programmation native | A VERIFIER SUR IPHONE | iOS demande d'abord l'autorisation au joueur ; personne ne peut toucher Autoriser sur le simulateur : a verifier sur un iPhone |
| Aucune pub sur iPhone | OK | pubs eteintes, aucun module de pub |
| Etoiles | OK | ajout et sauvegarde OK (0 -> 5 -> 0) |
| Boutique | OK | ouverture et fermeture OK |
| Ligue hebdomadaire | OK | semaine 2026-W53, palier برونزي |
| Cartes de niveau visibles au retour sur l'accueil | OK | 3 cartes, 3 allers-retours |
| Mise en page (360 de large) | OK | largeur 360 px ; encoche 62 pt, marge haute 55.5 px = 62 pt ; barre 114 px = 127 pt ; marge basse 43 pt |
| Ecran de demarrage ferme des que l'accueil est pret | OK | ferme a 14.6 s apres le debut du chargement de la page |
| Captures mode nuit et mode jour | OK | 7 captures (accueil-nuit, accueil-jour-avant, profil-jour-avant, accueil-jour, lecture-jour, entrainement-jour, profil-jour) ; titre jour : filtre drop-shadow(rgba(255, 255, 255, 0.65) 0px 1px 0px) |
| Aucun renvoi vers le Play Store | OK | https://iqra-quran26.netlify.app/ |
| Partage (duel WhatsApp) | OK | feuille de partage disponible ; lien = https://iqra-quran26.netlify.app/ |
| Stockage local | OK | OK |
| Connexion Apple (bouton et module) | OK | bouton visible, meme taille que Google (274x48), capture prise ; vrai essai sur iPhone avec le compte Apple |
| Textes Android caches sur iPhone | OK | politique sans AdMob, conseil batterie Android masque |
| Connexion Google (module) | OK | module present (test complet avec le vrai fichier Firebase iOS) |
| Aucun joueur invente dans le classement | OK | aucun |
| Ecriture : mots justes acceptes sans hamza ni signes | OK | 4 mots justes acceptes, 1 faux refuse |
| Mode jour : reponses en couleur, menu lisible | OK | juste rgb(11, 74, 48), faux rgb(138, 28, 18), menu rgb(240, 230, 200) |
| Premiere question : reponses visibles sans defiler | OK | 4 reponses visibles sur 4 |
| Etapes par niveau (5, 10 et 10 questions) | OK | facile 56 etapes, moyen 340, difficile 5700 |
| Pas de pub avant la 12e etape | OK | 0 etape(s) finie(s) : pubs bloquees (a partir de 12 etapes finies) |
| Etape facile complete (5 questions) et fin d'etape | OK | etape 1 : 5 reponses, 3 etoile(s) |
| Cadenas du moyen et du difficile | OK | moyen : 3 / 126 etoiles ; difficile : 0 / 765 etoiles du moyen ; la carte du difficile renvoie au facile |
| Parcours : etapes du facile jusqu'a ouvrir le moyen | OK | 41 etapes faciles en 358 s (tailles {"5":41}, 0 sans 3 etoiles, 0 sans ecran de fin) ; 126 etoiles, moyen ouvert ; pubs permises des 12 etapes finies ; etape 1 du moyen : 10 questions, 3 etoiles ; difficile ferme (0 / 765) |
| Une etape du difficile (10 questions) | OK | etape 1 du difficile : 10 questions, 3 etoile(s) ; 5700 etapes au total |
| Lancement d'une partie (quiz) | OK | partie lancee, 1 questions dans le paquet |
| Rappels de priere (activation par le joueur) | A VERIFIER SUR IPHONE | meme raison : autorisation iOS a donner sur un iPhone |
![dernier/capture-0031s.png](dernier/capture-0031s.png)
![dernier/capture-0083s.png](dernier/capture-0083s.png)
![dernier/capture-0134s.png](dernier/capture-0134s.png)
![dernier/capture-0181s.png](dernier/capture-0181s.png)
![dernier/capture-0258s.png](dernier/capture-0258s.png)
![dernier/capture-0332s.png](dernier/capture-0332s.png)
![dernier/capture-0411s.png](dernier/capture-0411s.png)
![dernier/capture-0492s.png](dernier/capture-0492s.png)
![dernier/capture-0557s.png](dernier/capture-0557s.png)
![dernier/capture-0626s.png](dernier/capture-0626s.png)
![dernier/capture-0702s.png](dernier/capture-0702s.png)
![dernier/capture-0775s.png](dernier/capture-0775s.png)
![dernier/capture-0837s.png](dernier/capture-0837s.png)
![dernier/capture-0900s.png](dernier/capture-0900s.png)
![dernier/capture-0962s.png](dernier/capture-0962s.png)
![dernier/capture-1023s.png](dernier/capture-1023s.png)
![dernier/capture-1097s.png](dernier/capture-1097s.png)
![dernier/capture-1159s.png](dernier/capture-1159s.png)
![dernier/capture-1221s.png](dernier/capture-1221s.png)
![dernier/capture-1284s.png](dernier/capture-1284s.png)
![dernier/capture-1346s.png](dernier/capture-1346s.png)
![dernier/capture-fin.png](dernier/capture-fin.png)
![dernier/nommee-accueil-jour-avant.png](dernier/nommee-accueil-jour-avant.png)
![dernier/nommee-accueil-jour.png](dernier/nommee-accueil-jour.png)
![dernier/nommee-accueil-nuit.png](dernier/nommee-accueil-nuit.png)
![dernier/nommee-cadenas.png](dernier/nommee-cadenas.png)
![dernier/nommee-carte-cadenas.png](dernier/nommee-carte-cadenas.png)
![dernier/nommee-connexion.png](dernier/nommee-connexion.png)
![dernier/nommee-entrainement-jour.png](dernier/nommee-entrainement-jour.png)
![dernier/nommee-fin-etape.png](dernier/nommee-fin-etape.png)
![dernier/nommee-lecture-jour.png](dernier/nommee-lecture-jour.png)
![dernier/nommee-moyen-ouvert.png](dernier/nommee-moyen-ouvert.png)
![dernier/nommee-profil-jour-avant.png](dernier/nommee-profil-jour-avant.png)
![dernier/nommee-profil-jour.png](dernier/nommee-profil-jour.png)
