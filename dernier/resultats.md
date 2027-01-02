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