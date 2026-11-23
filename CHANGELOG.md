# Journal des versions

Numérotation **X.Y.Z** : Z = correctif, Y = nouvelle fonctionnalité, X = changement majeur.
Le numéro courant est dans [APP_VERSION](APP_VERSION) ; chaque version publiée a un tag git `vX.Y.Z`.
Il s'affiche dans l'application, menu du compte, sous « Déconnexion ».

## 1.2.1 — 23/11/2026
- Versions logiques : numéro X.Y.Z affiché dans le menu du compte (avec le commit et la date de publication), cache de l'application nommé d'après la version, journal des versions.
- GitHub Actions : les pushes ne lancent plus que les tests ; la publication se fait depuis le Mac (`scripts/ftp.sh deploy`) ou à la main dans GitHub (Run workflow).

## 1.2.0 — 23/11/2026
- Rampage Boss : chaque joueur saisit son rang au classement serveur « Total Damage Ranking » (au lieu d'un rang d'alliance).
- Correctif : les membres (hors R4/R5) ne pouvaient pas enregistrer leurs scores Rampage (saisie effacée sans message).
- Livre d'alliance : nouvel ordre des catégories, « Exercice Champions » retiré, MVP de la semaine = 1er du classement MVP (champ manuel supprimé).
- Résultats : synthèse de la semaine en tête.
- Messages de confirmation en vert « validé » de la charte.
- Menu du compte : version de l'application et du cache.

## 1.1.0 — 23/11/2026
- Résultats : un accordéon par élément collecté (VS par jour, dons, livre, Rampage Boss), verrouillable / déverrouillable par les R4/R5, import rapide dans chaque bloc.
- Dons : date de collecte (du jour par défaut) qui choisit la semaine.
- Livre d'alliance : un classement hebdomadaire (publié le dimanche), pseudo + résultat obtenu à chaque place.
- Rampage Boss : scores à l'européenne (virgule, G = B, « Md »), message d'erreur sans effacer la saisie, confirmation d'enregistrement.
- Classement combiné : même % = même rang, départagé par le pseudo.
- Journal d'audit, « Agir comme » un membre ; Identité et Journal réservés au propriétaire (icônes en fin de menu R4+).
- Heure du serveur (ST, UTC-2) ou heure locale, fuseau horaire par joueur.
- Guide d'utilisation R4/R5 avec captures.

## 1.0.0 — 22/11/2026
- Première version publiée : API PHP (SQLite/MySQL), comptes et rôles, espace alliance (Accueil, Objectifs, Train, Desert Storm) et espace R4+.
- Objectifs VS + dons, trains et VIP, Desert Storm (vote clos le mercredi 20:00, titulaire/remplaçant, carte), Rampage Boss un dimanche sur deux.
- Charte graphique MRC3, 6 langues, application installable (PWA).
