# Resultats des tests iOS

Compilation : 74b21a4 sur ios-compilation, 12/12/2026 04:10 UTC

Video de l'essai : [dernier/video-iqra.mp4](dernier/video-iqra.mp4)

## Visite complete : chaque bouton touche

**145 essais, 0 problemes trouves**, en 16 min

### Problemes trouves

- Aucun

### Boutons sans effet visible (a regarder)

- Page مسابقة > المسار [setGameMode]
- Page مسابقة > المسار [setGameMode] > 6 [tapStage]
- Page مسابقة > المسار [setGameMode] > 7 [tapStage]
- Page مسابقة > المسار [setGameMode] > جزء مقفل [tapSeal]
- Page مسابقة > مبتدئ الفاتحة • قصار السور [selectLevel]
- Page تدريب > أكمل بالكتابة اكتب الكلمة بنفسك [setTrainDiff]
- Page تدريب > اختر الجواب 4 خيارات بدون وقت [setTrainDiff]
- Page حسابي > عالمي [switchLbTab] > المجموع الكلّي [switchLbScope]
- Page حسابي > بلدي [switchLbTab]

### Non touches volontairement

- Page حسابي > authOverlay > تسجيل الدخول بـ Google [loginWithGoogle] : connexion Google : a tester avec le vrai fichier Firebase iOS
- Page حسابي > authOverlay > ابدأ اللعب ✦ [loginWithPseudo] : ecrirait dans la vraie base Firebase (compte ou duel)
- Menu lateral > prayerPanel > تفعيل التذكير [IqraPrayer.enable] : demande l'autorisation des notifications iOS (a toucher sur un vrai iPhone)

### Tous les essais

| Ou | Bouton | Resultat | Effet |
|---|---|---|---|
| Carte rappel de priere | لاحقاً | ok | carte fermee, rappel laisse en pause (activable dans le menu) |
| Mode nuit | Heure et batterie en haut | ok | style DARK (attendu DARK) |
| Page مسابقة (zone parchScroll) | defilement | OK | 624 px parcourus |
| Page مسابقة | ابدأ المرحلة 1 [resumePlay] | OK | l'ecran change |
| Page مسابقة > ابدأ المرحلة 1 [resumePlay] | defilement | OK | 171 px parcourus |
| Page مسابقة > ابدأ المرحلة 1 [resumePlay] | ← خروج [confirmQuitGame] | OK | Confirmation demandee (reponse oui) : هل تريد الخروج من المسابقة؟ سيتم فقدان تقدمك الحالي. |
| Page مسابقة | 1 [showStreakInfo] | OK | l'ecran change |
| Page مسابقة | 2 [showShop] | OK | ouvre shopModal |
| Page مسابقة > shopModal | defilement | OK | 808 px parcourus |
| Page مسابقة > shopModal | 20 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Page مسابقة > shopModal | 50 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Page مسابقة > shopModal | 80 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Page مسابقة > shopModal | fermer (إغلاق [closeShop]) | OK | fenetre fermee |
| Page مسابقة | هدف اليوم 1/10 [goPage] | OK | l'ecran change |
| Page مسابقة | المسار [setGameMode] | aucun effet visible |  |
| Page مسابقة > المسار [setGameMode] (zone parchScroll) | defilement | OK | 624 px parcourus |
| Page مسابقة > المسار [setGameMode] | 1 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 2 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 3 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 4 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 5 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 6 [tapStage] | aucun effet visible |  |
| Page مسابقة > المسار [setGameMode] | 7 [tapStage] | aucun effet visible |  |
| Page مسابقة > المسار [setGameMode] | 8 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 9 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | 10 [tapStage] | OK | l'ecran change |
| Page مسابقة > المسار [setGameMode] | جزء مقفل [tapSeal] | aucun effet visible |  |
| Page مسابقة | مسابقة حرّة [setGameMode] | OK | l'ecran change |
| Page مسابقة > مسابقة حرّة [setGameMode] | defilement | OK | 317 px parcourus |
| Page مسابقة > مسابقة حرّة [setGameMode] | ابدأ المسابقة ✦ [startGame] | OK | l'ecran change |
| Page مسابقة | مبتدئ الفاتحة • قصار السور [selectLevel] | aucun effet visible |  |
| Page مسابقة | متوسط جزء عمّ • جزء تبارك [selectLevel] | OK | l'ecran change |
| Page مسابقة | متقدم البقرة • آل عمران • يس… [selectLevel] | OK | l'ecran change |
| Page قراءة | defilement | OK | 10726 px parcourus |
| Page قراءة | (icone) [goPage] | OK | l'ecran change |
| Page قراءة | 1 سورة الفاتحة مكية • 7 آية ← | OK | l'ecran change |
| Page قراءة > 1 سورة الفاتحة مكية • 7 آية ← | defilement | OK | 855 px parcourus |
| Page قراءة > 1 سورة الفاتحة مكية • 7 آية ← | (icone) [backToList] | OK | l'ecran change |
| Page قراءة | 2 سورة البقرة مدنية • 286 آية ← | OK | l'ecran change |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | defilement | OK | 6135 px parcourus |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | (icone) [backToList] | OK | l'ecran change |
| Page قراءة > 2 سورة البقرة مدنية • 286 آية ← | تحميل المزيد ↓ [loadMoreVerses] | OK | l'ecran change |
| Page تدريب | defilement | OK | 119 px parcourus |
| Page تدريب | (icone) [goPage] | OK | l'ecran change |
| Page تدريب | جزء عمّ كامل — كل المستويات── مبتدئ (الأ | OK | Liste : choix سورة الفاتحة — بدون إنترنت |
| Page تدريب | أكمل بالكتابة اكتب الكلمة بنفسك [setTrainDiff] | aucun effet visible |  |
| Page تدريب | اختر الجواب 4 خيارات بدون وقت [setTrainDiff] | aucun effet visible |  |
| Page تدريب | ابدأ التدريب ✦ [startTraining] | OK | l'ecran change |
| Page تدريب > ابدأ التدريب ✦ [startTraining] | defilement | OK | 144 px parcourus |
| Page تدريب > ابدأ التدريب ✦ [startTraining] | ← خروج [if] | OK | Confirmation demandee (reponse oui) : الخروج من التدريب؟ |
| Page حسابي | defilement | OK | 4798 px parcourus |
| Page حسابي | تغيير [openAvatarPicker] | OK | ouvre avatarPickerOverlay |
| Page حسابي > avatarPickerOverlay (zone 1) | defilement | OK | 646 px parcourus |
| Page حسابي > avatarPickerOverlay | نخلة مجاني [selectAvatarId] | OK | l'ecran change |
| Page حسابي > avatarPickerOverlay | إغلاق [closeAvatarPicker] | OK | l'ecran change |
| Page حسابي | الدوري [switchLbTab] | OK | l'ecran change |
| Page حسابي | عالمي [switchLbTab] | OK | l'ecran change |
| Page حسابي > عالمي [switchLbTab] | defilement | OK | 4798 px parcourus |
| Page حسابي > عالمي [switchLbTab] | المجموع الكلّي [switchLbScope] | aucun effet visible |  |
| Page حسابي > عالمي [switchLbTab] | نقاط اليوم [switchLbScope] | OK | l'ecran change |
| Page حسابي | بلدي [switchLbTab] | aucun effet visible |  |
| Page حسابي > بلدي [switchLbTab] | defilement | OK | 4798 px parcourus |
| Page حسابي > بلدي [switchLbTab] | عرض المراتب 21 – 40 | OK | l'ecran change |
| Page حسابي | نتائجي [switchLbTab] | OK | l'ecran change |
| Page حسابي | تدريب حرّ — بدون وقت ولا نقاط [goPage] | OK | l'ecran change |
| Page حسابي | تغيير الصورة الشخصية [openAvatarPicker] | OK | ouvre avatarPickerOverlay |
| Page حسابي > avatarPickerOverlay (zone 1) | defilement | OK | 646 px parcourus |
| Page حسابي > avatarPickerOverlay | مسجد مجاني [selectAvatarId] | OK | l'ecran change |
| Page حسابي > avatarPickerOverlay | fermer (✕ [closeAvatarPicker]) | OK | fenetre fermee |
| Page حسابي | تسجيل الدخول بـ Google [showAuthOverlay] | OK | ouvre authOverlay |
| Page حسابي > authOverlay | defilement | OK | 2738 px parcourus |
| Page حسابي > authOverlay | اختر بلدك 🇹🇳 تونس 🇲🇦 المغرب 🇩🇿 الج | OK | Liste : choix 🇹🇳 تونس |
| Page حسابي > authOverlay | fermer (تخطي — العب بدون تسجيل [skipAuth]) | OK | fenetre fermee |
| Barre du haut | defilement | OK | 340 px parcourus |
| Barre du haut | (icone) [toggleTheme] | OK | l'ecran change |
| Barre du haut | زائر [showProfileOrLogin] | OK | ouvre profileModal |
| Barre du haut > profileModal | defilement | OK | 340 px parcourus |
| Barre du haut > profileModal | 🇹🇳 تونس ✎ [document.getElementById] | OK | l'ecran change |
| Barre du haut > profileModal | fermer (إغلاق [closeProfile]) | OK | fenetre fermee |
| Barre du haut | Menu [openSidebar] | OK | ouvre sidebar |
| Barre du haut > sidebar (zone sidebar-nav) | defilement | OK | 497 px parcourus |
| Barre du haut > sidebar | المسابقة العب وافتح الشارات [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | التدريب تدرّب بدون ضغط [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | قراءة القرآن 114 سورة — مع إنترنت [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | الترتيب / حسابي أفضل النتائج [goPage] | OK | l'ecran change |
| Barre du haut > sidebar | مواقيت الصلاة متوقف — اضغط للتفعيل [showPrayerPanel] | OK | ouvre prayerPanel |
| Barre du haut > sidebar | المتجر نجوم وحيوات [showShop] | OK | ouvre shopModal |
| Barre du haut > sidebar | حول التطبيق الإصدار 2.6.9 [showAbout] | OK | ouvre aboutModal |
| Barre du haut > sidebar | تواصل معنا راسلنا [showContact] | OK | ouvre contactModal |
| Barre du haut > sidebar | سياسة الخصوصية Privacy Policy [showPrivacy] | OK | ouvre privacyModal |
| Barre du haut > sidebar | سياسة الخصوصية [showPrivacy] | OK | ouvre privacyModal |
| Barre du bas | defilement | OK | 340 px parcourus |
| Barre du bas | تدريب [goPage] | OK | l'ecran change |
| Barre du bas | أخطائي [openMistakes] | OK | l'ecran change |
| Barre du bas | اقرأ مسابقة [openPathMode] | OK | l'ecran change |
| Barre du bas | قراءة [goPage] | OK | l'ecran change |
| Barre du bas | حسابي [goPage] | OK | l'ecran change |
| Menu lateral (zone sidebar-nav) | defilement | OK | 497 px parcourus |
| Menu lateral | إغلاق [closeSidebar] | OK | l'ecran change |
| Menu lateral | المسابقة العب وافتح الشارات [goPage] | OK | l'ecran change |
| Menu lateral | التدريب تدرّب بدون ضغط [goPage] | OK | l'ecran change |
| Menu lateral | قراءة القرآن 114 سورة — مع إنترنت [goPage] | OK | l'ecran change |
| Menu lateral | الترتيب / حسابي أفضل النتائج [goPage] | OK | l'ecran change |
| Menu lateral | مواقيت الصلاة متوقف — اضغط للتفعيل [showPrayerPanel] | OK | ouvre prayerPanel |
| Menu lateral > prayerPanel | defilement | OK | 2738 px parcourus |
| Menu lateral > prayerPanel | fermer (✕ [closePrayerPanel]) | OK | fenetre fermee |
| Menu lateral | المتجر نجوم وحيوات [showShop] | OK | ouvre shopModal |
| Menu lateral > shopModal | defilement | OK | 2738 px parcourus |
| Menu lateral > shopModal | 20 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Menu lateral > shopModal | 50 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Menu lateral > shopModal | 80 [buyShopItem] | OK | Message affiche : لا تملك نجوماً كافية. العب لتربح نجوماً. |
| Menu lateral > shopModal | fermer (إغلاق [closeShop]) | OK | fenetre fermee |
| Menu lateral | حول التطبيق الإصدار 2.6.9 [showAbout] | OK | ouvre aboutModal |
| Menu lateral > aboutModal | defilement | OK | 2738 px parcourus |
| Menu lateral > aboutModal | إغلاق ✕ [closeAbout] | OK | l'ecran change |
| Menu lateral | تواصل معنا راسلنا [showContact] | OK | ouvre contactModal |
| Menu lateral > contactModal | defilement | OK | 2738 px parcourus |
| Menu lateral > contactModal | fermer (إغلاق [closeContact]) | OK | fenetre fermee |
| Menu lateral | سياسة الخصوصية Privacy Policy [showPrivacy] | OK | ouvre privacyModal |
| Menu lateral > privacyModal | defilement | OK | 2738 px parcourus |
| Menu lateral > privacyModal | policies.google.com/technologies/partner | OK | Lien : https://policies.google.com/technologies/partner-sites |
| Menu lateral > privacyModal | إغلاق ✕ [closePrivacy] | OK | l'ecran change |
| Menu lateral | سياسة الخصوصية [showPrivacy] | OK | ouvre privacyModal |
| Menu lateral > privacyModal | defilement | OK | 2738 px parcourus |
| Menu lateral > privacyModal | fermer ((icone) [closePrivacy]) | OK | fenetre fermee |
| Lecture | liste des sourates | OK | 114 sourates affichees |
| Lecture : liste des sourates | defilement | OK | 10726 px parcourus |
| Lecture | ouvrir 2 سورة البقرة مدنية • 286 آية  | OK | 2253 caracteres de texte |
| Lecture : 2 سورة البقرة مدنية • 286 آية  | defilement | OK | 6135 px parcourus |
| Lecture | versets suivants (2 سورة البقرة مدنية • 286 آية ) | OK |  |
| Lecture | ouvrir 36 سورة يس مكية • 83 آية ← | OK | 1604 caracteres de texte |
| Lecture : 36 سورة يس مكية • 83 آية ← | defilement | OK | 4463 px parcourus |
| Lecture | versets suivants (36 سورة يس مكية • 83 آية ←) | OK |  |
| Lecture | ouvrir 114 سورة الناس مكية • 6 آية ← | OK | 221 caracteres de texte |
| Lecture : 114 سورة الناس مكية • 6 آية ← | defilement | OK | 781 px parcourus |
| Lecture | retour a la liste | OK |  |
| Entrainement | juz Amma, 4 choix | OK | 170 questions chargees, 3 bonnes reponses donnees |
| Entrainement | juz Amma, ecrire le mot | OK | 170 questions chargees, 3 bonnes reponses donnees |
| Entrainement | sourate sans internet, 4 choix | OK | 5 questions chargees, 3 bonnes reponses donnees |
| Entrainement | sourate Yasin par internet, 4 choix | OK | 82 questions chargees, 3 bonnes reponses donnees |
| Partie complete | 20 reponses (3 fausses expres) | OK | ecran de fin : stageResult |
| Fin d'etape > stageResult | defilement | OK | 808 px parcourus |
| Fin d'etape | boutons de l'ecran de fin | OK | المرحلة 2 ← [stageAdThen] / أعد المرحلة لتجمع [stageAdThen] / أخطاء هذه المرحلة (3) [stageAdThen] / الخريطة [stageAdThen |
| Mode jour | Heure et batterie en haut | ok | style LIGHT (attendu LIGHT) |
| Retour mode nuit | Heure et batterie en haut | ok | style DARK (attendu DARK) |
## Auto-test Iqra sur simulateur iPhone

**18 / 21 reussis**, 2 a verifier sur iPhone

| Fonction | Resultat | Detail |
|---|---|---|
| Premier lancement : bouton ابدأ الآن et 2 questions | OK | 2 reponses donnees sur l'ecran du quiz |
| Plateforme iOS native | OK | ios, IS_NATIVE=true |
| Modules natifs (10) | OK | 10 modules presents |
| Questions fixes | OK | 170 questions (facile 47, moyen 52, difficile 71) |
| API Coran (alquran.cloud) | A CORRIGER | delai depasse (15 s) |
| Generateur infini de questions | OK | 3 questions generees (facile) |
| Firebase (connexion a la base) | OK | base joignable (lecture reservee aux joueurs connectes, normal) |
| Localisation | OK | 36.806, 10.181 |
| Horaires de priere (Adhan) | OK | 5 horaires affiches (Africa/Tunis) : 05:50 12:13 14:45 17:03 18:36 |
| Notifications : autorisation | OK | etat = prompt |
| Notifications : programmation native | A VERIFIER SUR IPHONE | iOS demande d'abord l'autorisation au joueur ; personne ne peut toucher Autoriser sur le simulateur : a verifier sur un iPhone |
| Pub interstitielle (test Google) | OK | pub chargee |
| Pub video recompensee (test Google) | OK | pub chargee |
| Etoiles | OK | ajout et sauvegarde OK (2 -> 7 -> 2) |
| Boutique | OK | ouverture et fermeture OK |
| Ligue hebdomadaire | OK | semaine 2026-W50, palier برونزي |
| Partage (duel WhatsApp) | OK | feuille de partage disponible ; lien = https://play.google.com/store/apps/details?id=com.techniccompo.iqra |
| Stockage local | OK | OK |
| Connexion Google (module) | OK | module present (test complet avec le vrai fichier Firebase iOS) |
| Lancement d'une partie (quiz) | OK | partie lancee, 44 questions dans le paquet |
| Rappels de priere (activation par le joueur) | A VERIFIER SUR IPHONE | meme raison : autorisation iOS a donner sur un iPhone |
![dernier/capture-0030s.png](dernier/capture-0030s.png)
![dernier/capture-0072s.png](dernier/capture-0072s.png)
![dernier/capture-0108s.png](dernier/capture-0108s.png)
![dernier/capture-0233s.png](dernier/capture-0233s.png)
![dernier/capture-0312s.png](dernier/capture-0312s.png)
![dernier/capture-0377s.png](dernier/capture-0377s.png)
![dernier/capture-0455s.png](dernier/capture-0455s.png)
![dernier/capture-0518s.png](dernier/capture-0518s.png)
![dernier/capture-0597s.png](dernier/capture-0597s.png)
![dernier/capture-0667s.png](dernier/capture-0667s.png)
![dernier/capture-0731s.png](dernier/capture-0731s.png)
![dernier/capture-0801s.png](dernier/capture-0801s.png)
![dernier/capture-0865s.png](dernier/capture-0865s.png)
![dernier/capture-fin.png](dernier/capture-fin.png)
