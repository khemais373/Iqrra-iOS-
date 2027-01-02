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
