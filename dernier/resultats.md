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