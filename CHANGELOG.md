# Journal des versions

Numérotation **X.Y.Z** : Z = correctif, Y = nouvelle fonctionnalité, X = changement majeur.
Le numéro courant est dans [APP_VERSION](APP_VERSION) ; chaque version publiée a un tag git `vX.Y.Z`.
Il s'affiche dans l'application, menu du compte, sous « Déconnexion ».

## 1.8.0 — 30/11/2026
- Objectifs : les dons d'une semaine peuvent être exclus des objectifs (R4+ > Résultats > bloc des dons > « Exclure les dons des objectifs ») ; seul le VS est alors évalué. Dons barrés et ⊘ dans la synthèse, bandeau pour les membres sur la page Objectifs.

## 1.7.0 — 30/11/2026
- Réglages de la semaine (R4+ > Résultats > roue dentée) : type de ligue, tier, adversaire du VS et serveur de l'adversaire, en plus du mode des objectifs (ligues et tiers déjà utilisés proposés en suggestion). Affichés dans Résultats et, pour les membres, sur la page Objectifs.
- Photos : la courbe « Évolution de la puissance totale » a une marge de chaque côté ; l'écart de la dernière photo n'est plus coupé.
- Schéma : migrations 009 et 010 (ligue, tier, adversaire et serveur de la semaine), appliquées automatiquement.

## 1.6.0 — 30/11/2026
- Objectifs VS — modes : les modes (nom + limite haute par jour, jusqu'à 10) se définissent dans R4+ > Règles ; chaque semaine on choisit seulement le mode dans R4+ > Résultats > roue dentée (Normal par défaut). Au-delà de la limite haute, le dépassement est retiré de l'atteinte du jour en part de l'objectif. L'ancienne limite unique devient un premier mode « Économie ».
- Objectifs VS : un jour peut être exclu des objectifs de la semaine (Résultats > bloc du jour), par ex. un jour de tentative de victoire avant de passer en économie ; ses scores restent affichés (barrés, ⊘) mais ne comptent plus.
- Résultats : colonne « Objectifs » (synthèse VS + dons) dans la synthèse de la semaine ; seuls les membres avec un score y figurent ; case « Membres avec score » retirée.
- Objectifs (membres) : jour sans résultat → « Aucune donnée saisie pour le moment » et « Objectif du VS 7.2M (9 coffres de récompenses) » (nombre de coffres réglable dans Règles) ; « Limite haute » mise en évidence ; recherche libre avec qg30 / qg30+ et bulle d'aide (i) ; sous-titre « Objectif VS » au classement du jour.
- Desert Storm (R4+) réorganisé en 6 onglets : Préparation (instance, votes, disponibilités), Composition des équipes (attribution, équipe A, équipe B), Stratégie (carte et plans, bascule A/B), Annonce (règles + message), Résultats (adversaires, issue Victoire/Défaite, score et no-show par joueur), Historique (résultats individuels ou bilan des équipes, 5 sem. / 10 sem. / tout). « No-show / inscriptions » sur 5 semaines à côté de chaque joueur. Sans instance : ni votes, ni inscriptions, ni équipes.
- Desert Storm (membres) : règles en haut de page ; carte et stratégie affichées pour leur équipe (bascule A/B).
- Photos : modification d'une photo existante (date et contenu) ; commandants sans fiche membre en liste compacte avec pseudo modifiable et suggestions pendant la frappe ; courbe de puissance à partir de 10G avec l'écart entre photos ; correction du tableau de bord des photos.
- Accueil du membre : historique de mes photos avec la colonne « Objectifs » (synthèse de la semaine), carte toujours ouverte ; rang et QG mieux espacés ; lien « Voir le planning » masqué tant que les trains ne sont pas publiés.
- Membres (R4+) : tableau en lecture compacte, fiche d'édition plein écran (crayon) et case « Édition groupée ».
- Interface : sur grand écran, un seul menu burger en haut à droite (Espace R4+, navigation, infos perso) ; la langue se choisit avec le fuseau horaire dans le menu du compte ; rubriques R4+ en icônes avec infobulle dès 600 px.
- Nombres : milliards affichés en G (K / M / G / T) ; la saisie accepte toujours « B ».
- Schéma : migrations 005 à 008 (score Desert Storm, issue des matchs, mode VS et jours exclus par semaine), appliquées automatiquement.

## 1.5.0 — 30/11/2026
- Objectifs VS : deux modes. Normal = limite basse seule. Économie = en plus une limite haute par jour ; au-delà, le dépassement est retiré de l'atteinte du jour en part de la limite basse (basse 10M, haute 20M, 22M réalisés → 80 %, jamais sous 0). Règle appliquée par le serveur (bilan, exclusions des trains) et affichée partout (VS, classements du jour, Résultats). Inactif tant que la limite haute est inférieure à la limite basse.
- Photos (R4+) : l'écran s'ouvre sur un tableau de bord de suivi — puissance totale et écart avec la photo précédente, commandants, puissance moyenne, membres actifs absents de la photo, courbe de la puissance totale, meilleures progressions et plus fortes baisses, changements de rang, arrivées et départs.
- Photos : répartition des niveaux de QG dans le temps (nombre de commandants par niveau, dégradé du jaune au vert, période 3 mois / 6 mois / 1 an / tout, détail au survol et tableau des chiffres).
- Photos : bouton « Prendre une nouvelle photo » et icône Archives pour les photos précédentes.
- Accueil du membre : « Ma dernière photo » affiche le classement dans l'alliance (avec places gagnées ou perdues) et parmi les commandants du même niveau de QG ; nouvelle section « Historique de mes photos » avec puissance, évolution, QG, classement et % des objectifs VS de la semaine de chaque photo. Le membre ne reçoit que ses propres données.

## 1.4.0 — 25/11/2026
- Photos (espace R4+) : relevé daté de l'alliance, une ligne par commandant « pseudo, rang, niveau de QG, puissance » (collage depuis un tableur ou texte). Aperçu avant enregistrement, explication de chaque ligne ignorée (format, rang, QG, puissance, doublon), historique consultable et supprimable. Jusqu'à 2 000 lignes, sans coupure silencieuse.
- Photos : un pseudo sans fiche membre est signalé avec trois choix — rattacher à un membre existant (pseudos proches suggérés), corriger le pseudo, ou créer le membre avec les données téléversées.
- La photo la plus récente met à jour rang, puissance et niveau de QG des fiches membres ; toutes les photos sont gardées pour un futur suivi en graphique (export et restauration compris).
- Accueil du membre : « Ma dernière photo » (rang, QG, puissance, évolution depuis la précédente). Un membre ne voit que ses propres données.
- Membres (R4+) : colonne « QG » ; chiffres clés revus — case « Ex-membres » et nombre de R4/R5 retirés, ajout de la puissance R3/R4/R5, pictogramme éclair pour la puissance.
- CLAUDE.md : consignes et règles métier du projet.

## 1.3.0 — 25/11/2026
- Connexion persistante : on reste connecté 30 jours sans visite (délai prolongé à chaque visite), même après fermeture du navigateur ou de l'application. Réglage `session_days` dans config.php.
- Bouton « afficher le mot de passe » (œil) dans les champs mot de passe ; le texte se masque de nouveau après 10 s ou à l'envoi.
- Résultats (R4+) : les tableaux de chaque jour VS et des dons sont toujours classés par score décroissant (l'ordre reste figé seulement pendant la saisie d'une case).
- Trains : une même personne ne peut pas être conducteur ET VIP dans la semaine (bloqué à l'écran et par le serveur) ; avertissement quand quelqu'un est conducteur, ou VIP, plusieurs jours.
- Desert Storm : les R4/R5 notent les joueurs affectés qui ne sont pas venus ; tableau de présence glissant sur les 5 dernières semaines (1 = venu, 0 = pas venu, vide = pas affecté) et compteur d'absences affiché pendant l'affectation. Visible des R4/R5 uniquement.
- Desert Storm : « Composition des équipes », « Plan de la carte » et « Stratégie » sont pliables (état retenu sur l'appareil).
- Mobile : l'application peut passer en paysage ; sur un téléphone en paysage, la barre du bas devient un menu burger.
- Outil local `scripts/reset-password.php` pour réinitialiser le mot de passe d'un compte en ligne de commande.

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
