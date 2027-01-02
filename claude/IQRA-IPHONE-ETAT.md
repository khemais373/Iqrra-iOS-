# اقرأ — État de la version iPhone (tenu par Duet)

*Suite de `claude/IQRA-IPHONE-ETAT-27-DEC-2026.md` (projet Ekkrz), que Duet ne peut pas modifier. Mis à jour à chaque étape, branche `ios-2.7.0`.*

## Fait
### Phase 1 — finitions visibles
- **1.1 Barre du haut :** les marges de l'encoche et de la barre du bas sont réduites comme la page (× 360 / largeur de l'écran). Mesure sur simulateur (essai ec7444d) : encoche 62 pt, marge 62 pt, barre 127 pt au lieu de 134. Rien sous l'encoche.
- **1.2 Mode jour :** titres et basmala en or foncé et net, sans halo (iPhone seulement, `html.ios body.light`). Avant/après envoyé à Khemais le 27 déc. (essai dfeed0c).
- **1.4 Écran de démarrage :** fermé par l'appli dès que la page est construite (polices prêtes ou 0,6 s au plus) ; sécurité native à 3 s (`ios-reglages.sh`, copie iOS seulement). Sur le Mac de test, la page met 13 s à se construire : c'est la sécurité de 3 s qui ferme. Durée réelle à vérifier sur l'iPhone de Youssef.
- **1.3 Icône et écran de démarrage :** icône envoyée par Khemais (512 px), carré vert plein cadre en 1024 × 1024 sans transparence, écran de démarrage sur #0D1F18. Validés par Khemais le 27 déc. (« Oui, intègre »), installés par `ios-reglages.sh` (essai dfeed0c : compilation réussie). Pas encore vus à l'écran : la vidéo de cet essai n'a pas été enregistrée.

### Phase 2 — conformité Apple
- **2.1** Bouton « تسجيل الدخول عبر Apple » (iPhone seulement, même taille que Google), avec `@capacitor-firebase/authentication` en `skipNativeAuth` ; un compte invité est relié pour garder la progression. Test réel : après le compte Apple.
- **2.2** Suppression d'un compte Apple : nouvelle connexion Apple, puis révocation de l'accès (API Firebase `accounts:revokeToken`, code d'autorisation), puis effacement.
- **2.3** AdMob n'est plus compilé pour l'iPhone (`ios.includePlugins` dans `capacitor.config.json`, sans effet sur Android). Plus d'identifiant AdMob, de liste SKAdNetwork ni de texte de suivi publicitaire. Android inchangé.
- **2.4** `ios-config/PrivacyInfo.xcprivacy` : compte, nom, e-mail, photo Google, contenu de jeu (liés, fonctionnement) ; statistiques Firebase (non liées). Pas de suivi.
- **2.5** `ITSAppUsesNonExemptEncryption = false`, iPhone seulement (`TARGETED_DEVICE_FAMILY = 1`), droit « Sign in with Apple » (`ios-config/App.entitlements`).
- **2.6** Xcode 26.3 (17C529), SDK iOS 26 : exigence actuelle d'Apple respectée (vu dans le journal de l'essai 1234be8).
- **31 déc. :** iPhone en vertical seulement et processeur arm64 exigé (le modèle Capacitor laissait les deux paysages et armv7). Nouveau contrôle `scripts/ios-conformite.sh` : vérifie l'appli compilée (Info.plist, manifeste, AdMob absent, fournisseur Apple, droit Sign in with Apple, code de connexion et de suppression, aucune clé) et publie `conformite.md`.
- **2.7** Masqués sur iPhone : conseil batterie Android, alarmes exactes, section AdMob de la politique (remplacée par « pas de pubs sur iPhone »).

### Phase 3 — dossier App Store
- `claude/IQRA-APP-STORE-DOSSIER.md` : textes, confidentialité, âge, catégorie, note à l'examinateur.
- `site-pages/` : page d'assistance et ajout Apple pour la politique. **Pas déployé.**
- `.github/workflows/ios-testflight.yml` : envoi TestFlight à la main ; s'arrête tant que les secrets Apple n'existent pas.
- **1er janv. :** dossier relu (écrans des captures, note à l'examinateur précisée pour la suppression d'un compte Apple, iPhone en vertical, point sur les noms de joueurs pour l'âge). Captures App Store : carte de prière cachée, visite et bandeau TEST coupés, attente de 60 s par capture.
- **Captures App Store faites le 1er janv.** (essai ff5ad20, iPhone Pro Max, 1320 × 2868, 9:41, mode nuit) : accueil, parcours, lecture, entraînement à 4 choix, horaires de prière, question. Copies sans transparence dans le dossier partagé du projet Duet (`iqra-ios/captures-app-store/`). À valider par Khemais.
- Captures App Store : écrire `[captures-store]` dans le message d'un enregistrement (iPhone Pro Max, 9:41, 6 écrans de 1320 × 2868).

### Corrections du 30 décembre (demandées par Khemais)
- **Classement :** plus aucun joueur inventé (`LB_SEED_ON = false`), seulement les vrais joueurs de Firebase. Sans compte ou sans connexion, le message d'inscription ou d'erreur reste affiché.
- **Mode jour, réponses :** vert et rouge visibles, messages lisibles (partie et entraînement).
- **Mode jour, menu latéral :** textes clairs sur le fond sombre.
- **Réponses visibles dès la première question** (`showAnswers()`), en partie et en entraînement à 4 choix.
- **Entraînement écrit :** `sameWordAr()` accepte le mot sans voyelles, sans hamza et en écriture courante (99,8 % des mots du Coran testés, contre 46,5 % avant).
- **Essai :** 4 contrôles ajoutés, fausse alerte « textes Android » corrigée, retour au Mac Apple Silicon (`macos-15`).
- Ces lignes de `www/index.html` sont communes avec Android : **à reprendre dans `IQRAA APP`**, qui n'a pas été modifié.

### Étapes courtes et cadenas (2 janvier, demandés par Khemais)
- Étapes de 5 questions (facile, 56 étapes), 10 (moyen, 340) et 20 (difficile, 2 850). Réglages `STAGE_SIZES`, `LEVEL_LOCKS`, `ADS_FROM_STAGE` en tête du parcours.
- Cadenas : moyen à 75 % des étoiles du facile (126), difficile à 75 % du moyen (765, choix de Khemais). Barre d'étoiles sur la carte du niveau, fenêtre du cadenas ; les joueurs qui avaient déjà joué gardent l'accès.
- Aucune pub tant que 12 étapes ne sont pas finies.
- Fusionné dans `ios-2.7.0` le 2 janv. sur l'accord de Khemais. Essai d0ecf77 : 41 étapes faciles jouées (3 étoiles chacune), moyen ouvert à 126 étoiles, pubs permises à 12 étapes, étape du moyen à 10 questions, difficile fermé. **À reprendre dans `IQRAA APP` (Android).**

## Calendrier
- Phase 2 : jeudi 31 déc. ; phase 3 : vendredi 1er janv. (demande de Khemais). Le code des deux phases est déjà sur la branche et compile (essai dfeed0c).

## Reste à faire
- En attente de l'accord de Khemais : écran blanc au démarrage (fond sombre proposé) et ligne « أسئلة متبقية » trop pâle en mode jour.
- Validation par Khemais : textes arabes de la fiche et 6 captures.
- SDK iOS 27 probablement exigé vers avril 2027 : à surveiller après la sortie.
- Phase 4 (compte Apple de Julia), phase 5 (iPhone de Youssef).

## Problèmes et points à signaler
- `www/index.html` de l'iPhone contient des lignes que la copie Android du PC n'a pas encore : à réunir à la prochaine version Android.
- Le bouton « Run workflow » de TestFlight n'apparaît que si le fichier est sur `main` (accord de Khemais nécessaire).
- Firebase : activer le fournisseur Apple et créer l'appli iOS (phase 4), sinon la connexion Apple échouera.
