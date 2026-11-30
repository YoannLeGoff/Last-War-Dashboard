# QG Alliance MRC3 — Last War

Application PHP (API JSON + PWA en JavaScript sans framework) pour gérer l'alliance : objectifs VS et dons, trains/VIP, Desert Storm, espace R4+ (R4/R5 et propriétaire). Cahier des charges : [CAHIER-DES-CHARGES.md](CAHIER-DES-CHARGES.md).

## Données : règle absolue

- La **prod est la vraie base**. Ne jamais envoyer `data/`, `seed/`, `backups/`, `config.php` ni aucun `.sqlite/.json/.csv` vers GitHub ou le FTP.
- En local (`data/app.sqlite`), ne jamais vider une table entière : ne supprimer que ses propres données de test. Tester sur une **copie** : `DB_PATH=<copie>.sqlite php …`.

## Outils sur ce Mac

- PHP vient de **XAMPP**, il n'est pas dans le PATH : `/Applications/XAMPP/bin/php`.
- Serveur local : `/Applications/XAMPP/bin/php -S 127.0.0.1:8088 -t public` → <http://127.0.0.1:8088>
- Tests : `/Applications/XAMPP/bin/php tests/run.php`
- Pas de Node : vérifier la syntaxe JS avec `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -e "new Function(read('public/assets/app.js'))"`.
- `git` et `python3` affichent « unable to locate a suitable SDK » mais fonctionnent.
- Mot de passe perdu (local) : `php scripts/reset-password.php <identifiant>`.

## Code

- Serveur : `src/` (Api.php = opérations et droits, Store.php = accès base, Rules.php = règles de calcul, Auth.php = sessions). Point d'entrée : `public/api/index.php`.
- Client : `public/assets/app.js` (une fonction `vXxx()` par écran, actions via `data-act` dans les gestionnaires `click`/`change`).
- **Toute règle se vérifie aussi côté serveur** (Api.php), pas seulement à l'écran.
- Ce qui est réservé aux R4/R5 ne doit pas être envoyé aux membres par l'API (voir `membersFor`, `weeksFor`, `dsFrom`).
- Schéma : nouveau fichier `migrations/NNN_nom.{sqlite,mysql}.sql` ; `ALTER TABLE … ADD COLUMN` est rejouable sans risque, appliqué automatiquement au chargement.
- Textes : 6 langues. fr, en, ar, id, de dans `public/assets/i18n-app.js` ; pt dans `public/assets/i18n-pt.js`. Toute nouvelle clé dans les 6. L'arabe est en RTL (utiliser `inset-inline-*`).

## Version et publication

- Numéro dans `APP_VERSION` (X.Y.Z : Z correctif, Y fonctionnalité, X majeur), entrée dans [CHANGELOG.md](CHANGELOG.md), tag git `vX.Y.Z`.
- Publication FTP depuis le Mac : `PHP=/Applications/XAMPP/bin/php scripts/ftp.sh deploy` (code seul ; `DRY_RUN=1` pour voir la liste sans envoyer).
- Ne commiter / publier que sur demande.

## Règles métier décidées

- **Objectifs VS, deux modes** (réglage de l'alliance) : Normal = limite basse seule ; Économie = en plus une limite haute par jour, au-delà de laquelle le dépassement est retiré de l'atteinte du jour en part de la limite basse (basse 10M, haute 20M, 22M → 80 %, jamais sous 0). Inactif tant que haute < basse.
- **Photos (R4+)** : l'écran s'ouvre sur un tableau de bord de suivi ; « Prendre une nouvelle photo » et icône Archives (photos précédentes).
- **Connexion** : persistante 30 jours sans visite (`session_days`), prolongée à chaque visite.
- **Mot de passe** : bouton « œil » pour l'afficher, remasqué après 10 s.
- **Résultats R4+** : chaque jour VS et les dons classés par score décroissant (figé seulement pendant la saisie d'une case).
- **Trains** : une personne ne peut pas être conducteur ET VIP dans la même semaine (bloqué). Conducteur ou VIP plusieurs jours : permis, avec avertissement (R4/R5 en édition).
- **Desert Storm** : les R4/R5 marquent les absents (affecté mais pas venu). Tableau de présence glissant sur 5 semaines : 1 = venu, 0 = pas venu, vide = pas affecté. Compteur d'absences visible pendant l'affectation. Absences invisibles des membres.
- **Desert Storm** : blocs Composition, Carte et Stratégie pliables, état retenu sur l'appareil.
- **Mobile** : paysage autorisé ; téléphone en paysage → la barre du bas devient un menu burger.
- **Membres R4+** : pas de case « Ex-membres » dans les chiffres clés.
- **Photos (R4+)** : relevé daté (date + heure, fuseau de l'alliance), une ligne par commandant « pseudo, rang (R1–R5), niveau de QG, puissance » (QG facultatif ; avec espaces, « QG30 » obligatoire si la puissance contient des espaces). Un pseudo sans fiche membre est signalé avec trois choix : rattacher à un membre existant (pseudos proches suggérés), corriger le pseudo, ou créer le membre avec les données téléversées. Toutes les photos sont gardées (futurs graphiques de suivi). La plus récente met à jour rang, puissance et QG des fiches (sauf rang d'un EX ; une photo sans QG n'efface pas celui de la fiche). Chaque membre voit sur l'accueil sa dernière photo et l'évolution depuis la précédente ; il ne voit pas celles des autres.

## Mes demandes

<!-- Ajoutez ici vos petites demandes et préférences, une par ligne. Exemple :
- Les messages de confirmation sont en vert « validé ».
-->
