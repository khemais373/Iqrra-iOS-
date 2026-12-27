# اقرأ — État de la version iPhone (tenu par Duet)

*Suite de `claude/IQRA-IPHONE-ETAT-27-DEC-2026.md` (projet Ekkrz), que Duet ne peut pas modifier. Mis à jour à chaque étape, branche `ios-2.7.0`.*

## Fait
### Phase 1 — finitions visibles
- **1.1 Barre du haut :** les marges de l'encoche et de la barre du bas sont réduites comme la page (× 360 / largeur de l'écran). Mesure sur simulateur (essai ec7444d) : encoche 62 pt, marge 62 pt, barre 127 pt au lieu de 134. Rien sous l'encoche.
- **1.2 Mode jour :** titres et basmala en or foncé et net, sans halo (iPhone seulement, `html.ios body.light`). Avant/après demandé à Khemais.
- **1.4 Écran de démarrage :** fermé par l'appli dès que la page est construite (polices prêtes ou 0,6 s au plus) ; sécurité native à 3 s (`ios-reglages.sh`, copie iOS seulement).
- **1.3 Icône et écran de démarrage :** intégration prête dans `ios-reglages.sh` (fichiers `ios-assets/AppIcon-1024.png` et `ios-assets/splash-2732.png`). **En attente** du fichier de l'icône validée et de l'accord de Khemais.

### Phase 2 — conformité Apple
- **2.1** Bouton « تسجيل الدخول عبر Apple » (iPhone seulement, même taille que Google), avec `@capacitor-firebase/authentication` en `skipNativeAuth` ; un compte invité est relié pour garder la progression. Test réel : après le compte Apple.
- **2.2** Suppression d'un compte Apple : nouvelle connexion Apple, puis révocation de l'accès (API Firebase `accounts:revokeToken`, code d'autorisation), puis effacement.
- **2.3** AdMob n'est plus compilé pour l'iPhone (`ios.includePlugins` dans `capacitor.config.json`, sans effet sur Android). Plus d'identifiant AdMob, de liste SKAdNetwork ni de texte de suivi publicitaire. Android inchangé.
- **2.4** `ios-config/PrivacyInfo.xcprivacy` : compte, nom, e-mail, photo Google, contenu de jeu (liés, fonctionnement) ; statistiques Firebase (non liées). Pas de suivi.
- **2.5** `ITSAppUsesNonExemptEncryption = false`, iPhone seulement (`TARGETED_DEVICE_FAMILY = 1`), droit « Sign in with Apple » (`ios-config/App.entitlements`).
- **2.7** Masqués sur iPhone : conseil batterie Android, alarmes exactes, section AdMob de la politique (remplacée par « pas de pubs sur iPhone »).

### Phase 3 — dossier App Store
- `claude/IQRA-APP-STORE-DOSSIER.md` : textes, confidentialité, âge, catégorie, note à l'examinateur.
- `site-pages/` : page d'assistance et ajout Apple pour la politique. **Pas déployé.**
- `.github/workflows/ios-testflight.yml` : envoi TestFlight à la main ; s'arrête tant que les secrets Apple n'existent pas.
- Captures App Store : écrire `[captures-store]` dans le message d'un enregistrement (iPhone Pro Max, 9:41, 6 écrans de 1320 × 2868).

## Reste à faire
- Icône et écran de démarrage (1.3) ; captures App Store après validation du design.
- 2.6 : vérifier Xcode 26 / SDK iOS 26 dans le journal de compilation (SDK iOS 27 exigé en avril 2027).
- Phase 4 (compte Apple de Julia), phase 5 (iPhone de Youssef).

## Problèmes et points à signaler
- `www/index.html` de l'iPhone contient des lignes que la copie Android du PC n'a pas encore : à réunir à la prochaine version Android.
- Le bouton « Run workflow » de TestFlight n'apparaît que si le fichier est sur `main` (accord de Khemais nécessaire).
- Firebase : activer le fournisseur Apple et créer l'appli iOS (phase 4), sinon la connexion Apple échouera.
