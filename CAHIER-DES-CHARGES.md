# QG Alliance — Last War · Cahier des charges

> Document de reprise pour **Claude Code**. Objectif : régénérer, dans un dépôt GitHub publié par FTP, le tableau de bord « QG Alliance » actuellement prototypé en page Claude, avec **les mêmes fonctionnalités**, plus une vraie authentification par membre.
>
> Fichiers fournis avec ce document :
> - `lastwar-data-2026-W47.json` : export complet des données (paramètres, 100 membres, semaine du 15 au 21/11/2026, Desert Storm du 27/11). **Il sert de jeu de données initial (seed).**
> - `vs-2026-W47.csv` : la même semaine VS à plat, pour vérifier les calculs.
> - `reference-index.html` : le prototype actuel, en un seul fichier (HTML/CSS/JS). Il sert de **référence fonctionnelle et visuelle** : textes, règles de calcul et traductions peuvent en être repris.

---

## 1. Contexte

- Jeu : **Last War: Survival** (mobile). Alliance **[MRC3] THE M3RCENARIES**, environ 100 membres.
- Utilisateurs : le propriétaire (R5/admin), les **R4/R5**, qui saisissent et décident, et les **membres**, qui consultent.
- Usage principal : chaque semaine, saisir les résultats (VS, dons, livre d'alliance), puis en déduire **les conducteurs de train et les sièges VIP de la semaine suivante**, et organiser le **Desert Storm**.
- Il n'existe pas d'API du jeu. Toutes les données sont **saisies à la main ou importées par copier-coller** (et, à terme, depuis des captures d'écran : voir §10).

## 2. Cible technique proposée

Contraintes : un hébergement mutualisé accessible en **FTP**, un dépôt **GitHub**, et un propriétaire développeur JS/PHP.

| Couche | Choix recommandé | Pourquoi |
|---|---|---|
| Backend | **PHP 8.2+**, API JSON (`/api/*.php`), sans framework ou micro-framework (Slim) | Tourne sur tout mutualisé, déploiement FTP simple |
| Base | **MySQL/MariaDB**, avec repli **SQLite** si l'hébergeur n'a pas MySQL | Disponible partout |
| Frontend | **Vanilla JS + modules ES**, ou Vite → build statique ; un CSS unique | Pas de Node sur le serveur ; le build se fait en CI |
| Auth | Sessions PHP (cookie `HttpOnly`, `Secure`, `SameSite=Lax`), mots de passe `password_hash()` (bcrypt/argon2) | Un login distinct par membre (besoin exprimé) |
| CI/CD | **GitHub Actions** : lint + tests + build, puis déploiement FTP (`SamKirkland/FTP-Deploy-Action`) | Secrets FTP dans *GitHub → Settings → Secrets* |
| i18n | Fichiers `lang/{fr,en,ar,id,de}.json` | Repris du prototype (objet `I18N`) |

Arborescence suggérée :
```
/public          index.html, assets/, app.js, styles.css   (racine web)
/public/api      *.php (endpoints JSON)
/src             PHP : Db.php, Auth.php, Rules.php, Repos/*.php
/migrations      001_init.sql …
/seed            lastwar-data-2026-W47.json + import_seed.php
/lang            fr.json en.json ar.json id.json de.json
/tests           PHPUnit (règles de calcul) + tests JS
.github/workflows/deploy.yml
```
Ne **jamais** committer de secrets : `config.php` est généré depuis `config.example.php`, et les identifiants de base et FTP passent par des variables d'environnement ou des secrets GitHub.

## 3. Rôles et authentification

| Rôle | Qui | Droits |
|---|---|---|
| `owner` | Le propriétaire | Tout, y compris la gestion des comptes et des rôles |
| `officer` | R4 / R5 | Toute la saisie, la validation, la Configuration, les membres |
| `member` | Membres de l'alliance | Lecture ; s'inscrire lui-même au Desert Storm ; « Ma semaine » |

- **Un compte par membre**, rattaché à **un pseudo** de la table `members` (1 compte ↔ 1 membre).
- Création des comptes par un officer : il génère un **lien d'invitation à usage unique** (jeton aléatoire de 32 octets, expiration 7 jours), que le membre ouvre pour choisir son mot de passe. Le mot de passe n'est jamais communiqué en clair par l'officer.
- « Mot de passe oublié » : un officer régénère un lien d'invitation (pas besoin d'envoyer d'e-mail, puisque les liens circulent dans le chat de l'alliance).
- Le **rôle est porté par le compte**, pas par le rang du jeu. Le rang R1 à R5/EX reste une donnée d'affichage.
- **Toutes les autorisations sont vérifiées côté serveur.** Le front masque seulement l'interface. Les requêtes en écriture exigent un jeton CSRF.
- Une fois connecté, **le profil détermine l'affichage** (§6.0).

## 4. Modèle de données

Les identifiants de membres du seed (`m0w5qc5o`…) sont des chaînes ; conservez-les comme clé (`VARCHAR(16)`).

```sql
settings(key VARCHAR(64) PK, value JSON)               -- voir §4.1
members(id PK, name, rank ENUM('R1','R2','R3','R4','R5','EX'), power BIGINT, active BOOL, note TEXT)
users(id PK, member_id FK UNIQUE NULL, login UNIQUE, pass_hash, role ENUM('owner','officer','member'), lang, created_at, last_login)
invites(token_hash PK, member_id, role, expires_at, used_at)
vs_scores(week CHAR(8), member_id, day TINYINT 1-5, points BIGINT NULL, PRIMARY KEY(week,member_id,day))  -- NULL = non saisi, 0 = zéro saisi
donations(week, member_id, amount BIGINT, PRIMARY KEY(week,member_id))
trains(week, day TINYINT 0-6, conductor_id NULL, vip_id NULL, note, PRIMARY KEY(week,day))  -- 0 = dimanche … 6 = samedi
book(week, day 0-6, category ENUM('mvp','don','ex','grind'), position 1-3, member_id, PRIMARY KEY(week,day,category,position))
week_meta(week PK, mvp_member_id NULL)
announcements(id PK, week, day NULL 0-6, text VARCHAR(400), important BOOL, created_by, created_at)
ds_events(id PK, date DATE, time_a, time_b, opp_a, opp_b, result_a, result_b, plan JSON)
ds_signups(event_id, member_id, pref ENUM('A','B','AB','X'), note, source ENUM('self','officer'), status ENUM('pending','ok','no'), PRIMARY KEY(event_id,member_id))
ds_assign(event_id, member_id, team ENUM('A','B'), role ENUM('main','sub'), zone VARCHAR(80), PRIMARY KEY(event_id,member_id))
audit_log(id, user_id, action, payload JSON, at)       -- qui a saisi/modifié quoi
```

### 4.1 Paramètres (`settings`), valeurs actuelles

| Clé | Valeur | Rôle |
|---|---|---|
| `name` / `tag` | THE M3RCENARIES / MRC3 | En-tête |
| `vsMin` | 7 200 000 | Objectif VS **par jour** |
| `donMin` | 50 000 | Objectif de dons **par semaine** |
| `vsReq` / `donReq` | 90 / 90 | % visé par critère |
| `vsFloor` / `donFloor` | 70 / 50 | Planchers par critère |
| `vipMode` | `rotation` (ou `next7`) | Attribution des sièges VIP |
| `avoidRepeat` | true | Ne pas reprendre les conducteurs de la semaine précédente |
| `dsMain` / `dsSubs` | 20 / 10 | Titulaires et remplaçants par équipe au Desert Storm |
| `buildings` | liste `{n, c}` | Postes du Desert Storm et nombre de joueurs ; **l'ordre fixe la priorité** |
| `phases` | 3 libellés | Phases du plan de bataille |

### 4.2 Format du seed JSON

`settings`, `members{id:{name,rank,power,active,note}}`, `weeks{"2026-W47":{vs{id:{d1..d5}}, don{}, train{d0..d6:{conductor,vip,note}}, book{}, weekMvp, ann{}}}`, `desertStorm{id:{…}}`.

⚠️ Dans le seed, la clé `train` de 2026-W47 a été saisie avec `d1..d6`, où **d1 = lundi**, d0 étant le dimanche. Dans `vs`, `d1..d5` = lundi à vendredi. Écrire `import_seed.php` qui charge ce fichier de façon idempotente.

## 5. Règles métier (à tester unitairement)

### 5.1 Semaine
- La semaine de l'alliance va du **dimanche au samedi**.
- Clé de semaine = semaine ISO du lundi qui suit le dimanche. Exemple : dim. 15/11/2026 → `2026-W47`. Un dimanche appartient à la semaine ISO **suivante**.
- **Le VS ne compte que du lundi au vendredi** (5 jours). Il n'y a pas de colonne samedi.

### 5.2 Saisie des nombres
- Formats acceptés : `7.2M`, `7,2M`, `850k`, `7 200 000`, `7.200.000`.
- Pour le VS et la puissance, un nombre seul **< 1000** est lu en **millions** (`7,2` = 7 200 000).
- Pour les dons, la valeur est prise telle quelle (`50000`, `50k`).
- Affichage : **toujours 2 décimales** avec suffixe (`9.10M`, `81.18M`, `50.00K`). En base, la valeur est stockée en entier.
- **Case vide ≠ 0.** `NULL` = non saisi ; `0` = saisi à zéro, affiché « 0 » et encadré en rouge.

### 5.3 « Sous les objectifs » : score avec compensation
Pour une semaine `W` et un membre actif (actif = `active` et rang ≠ EX) :
```
days      = jours VS pris en compte
            - évaluation PARTIELLE (vue d'ensemble, projections) : jours où au moins un membre a un score saisi
            - évaluation FINALE (exclusion trains/VIP) : les 5 jours si au moins un est saisi, sinon aucun
vsOn      = days non vide ET vsMin > 0
donOn     = donMin > 0 ET au moins un don > 0 saisi pour W
vp        = floor( moyenne_{d∈days}( min(score_d, vsMin) / vsMin ) × 100 )   -- jour non saisi = 0
dp        = floor( don / donMin × 100 )
score     = (vsOn ? min(vp,100) : 0) + (donOn ? min(dp,100) : 0)
requis    = (vsOn ? vsReq : 0) + (donOn ? donReq : 0)          -- actuellement 90 + 90 = 180
SOUS      = score < requis  OU  (vsOn ET vp < vsFloor)  OU  (donOn ET dp < donFloor)
```
- Chaque jour VS est plafonné à 100 % : 14,4M un jour puis 0 le lendemain = **50 %** sur ces deux jours.
- Un surplus d'un critère compense l'autre (VS 100 % + dons 80 % = 180 → OK).
- Affichage d'un cas : nom en grand, puis `VS 85 % · Dons 92 % — 177/180`. Un ⚠ marque un plancher non atteint.
- Tri : par score croissant.

**Cas de test obligatoires** (vsMin = 7,2M, donMin = 50K, 90/90, planchers 70/50) :

| VS (5 jours) | Dons | Attendu |
|---|---|---|
| 7,2M × 5 | 50 000 | OK (200/180) |
| 7,2M × 5 | 40 000 | OK (180/180) |
| 6,5M × 5 | 50 000 | OK (90 + 100) |
| 7,2M × 5 | 20 000 | SOUS (plancher dons, 140/180) |
| 14,4 / 0 / 14,4 / 0 / 14,4 | aucun don saisi | SOUS (VS 60 %) |
| lundi seul saisi : 9M | — | Partiel : OK |

Contrôle sur le seed (semaine W47, finale, sans dons) : **sous 90 %** → à recalculer et comparer avec le CSV (`pct_vs_plafonne`).

### 5.4 Trains et VIP
- Pour la semaine `S`, ils sont calculés à partir de la semaine `S-1`.
- `rk` = classement par **total VS brut** de S-1 (lundi à vendredi), limité aux membres actifs **non exclus** (§5.3 en évaluation finale sur S-1).
- **Conducteurs** = les 7 premiers de `rk`, en sautant ceux qui ont été conducteurs en S-1 si `avoidRepeat`. Si cela ne suffit pas, on complète avec les suivants. Ils sont attribués dans l'ordre du dimanche au samedi.
- **VIP** :
  - `next7` : les 7 suivants de `rk` ;
  - `rotation` : les membres actifs non exclus et non conducteurs, triés par nombre de VIP sur les 8 dernières semaines (croissant), puis par total VS décroissant ; on prend les 7 premiers.
- En sélection manuelle, un exclu apparaît grisé avec ⛔ et ne peut pas être choisi.
- Le **planning projeté** (Prévisions S+1) est recalculé en direct pendant la semaine avec l'évaluation partielle. **La validation n'écrit en base que si le VS de la semaine est complet** ; sinon, avertissement.
- Compteur d'équité : nombre de fois conducteur et VIP sur les 8 dernières semaines.

### 5.5 Desert Storm
- Un événement est rattaché à une date. L'onglet n'affiche que les événements **de la semaine sélectionnée**, et la création propose le vendredi par défaut.
- Inscriptions : un membre choisit A, B, « A ou B » ou Absent. Une auto-inscription passe en **⏳ en attente** jusqu'à validation par un officer (✔ / ✕ / « Tout valider »). Si le membre change son choix, l'inscription repart en attente. Un choix saisi par un officer est validé d'office.
- **Seules les inscriptions validées** comptent pour la composition.
- Répartition automatique : on respecte les préférences A/B, puis les « A ou B » vont à l'équipe la moins remplie (à égalité, la moins puissante). Capacité par équipe = `dsMain + dsSubs`. Dans chaque équipe, tri par puissance décroissante : les `dsMain` premiers sont titulaires, les suivants remplaçants.
- Placement sur les bâtiments : on déplie `buildings` selon `c` (le nombre de places), et les titulaires les plus puissants prennent les premiers postes.
- Il y a aussi un plan par phase et par équipe, un résultat par équipe, et une annonce à copier.

### 5.6 Livre d'alliance et MVP
- Pour chaque jour (dimanche à samedi), 4 catégories : **MVP, Donation** (pas tous les jours), **Exercice champions, Grind King** (endurance utilisée). Jusqu'à 3 noms chacune, sans doublon dans une même catégorie un même jour.
- Un palmarès de la semaine compte les citations par catégorie et au total.
- Le **MVP de la semaine** est désigné par le jeu et **saisi manuellement**, pas calculé.

### 5.7 Membres
- Rang `EX` = ancien membre. La note doit expliquer le départ (le champ reste encadré en rouge tant qu'elle est vide). Un EX est exclu des trains, du VS et du Desert Storm, mais **son historique est conservé**.
- Désactiver un membre (`active = false`) le retire des plannings sans le supprimer.
- Import en masse : `Pseudo ; R4 ; 120M`, une ligne par membre.
- Filtre libre : sur le pseudo et la note, sans tenir compte des accents ni des majuscules. Un mot égal à un rang (`r4`, `ex`…) filtre sur ce rang exact.

## 6. Interface

**Navigation principale = sélecteur de semaine** : ◀ « DIM. 15/11 – SAM. 21/11 » ▶, avec l'état *en cours / passée / à venir*, le numéro de semaine et un bouton « Cette semaine ». Tout le reste dépend de la semaine sélectionnée. Le changement de semaine se fait le dimanche.

### 6.0 Selon le profil connecté
- **member** : les onglets de consultation ; une carte **« Ma semaine »** en tête (mon % VS, mes dons, mon score, mon statut, mes jours de conducteur ou VIP cette semaine et la suivante, mon poste au Desert Storm) ; sa propre ligne surlignée partout ; l'inscription au Desert Storm.
- **officer / owner** : en plus, les champs de saisie, les boutons de génération et de validation, et le menu **⚙️ Configuration**.

### 6.1 Onglets de la semaine
1. **🗓️ Vue d'ensemble** (uniquement ces trois blocs) :
   - Annonces de la semaine (les importantes en rouge et en premier ; rattachement à un jour possible).
   - **Conducteurs & VIP jour par jour** (7 cartes, aujourd'hui mis en évidence).
   - **Sous les objectifs** : évaluation partielle. Aucune donnée saisie → liste vide avec un message. Dons non saisis → critère ignoré, avec une mention. Noms en **grand**.
2. **🚂 Désignations** : trains et VIP de la semaine (édition par un officer), encart des exclus (calculés sur S-1), message prêt à copier, tableau d'équité.
3. **📊 Résultats** :
   - Tableau VS lundi → vendredi + total + % VS + dons + % dons. **Triable** (clic sur l'en-tête) et **filtrable** (texte, plus filtres rapides : sous les objectifs / objectifs atteints / au moins un jour sous l'objectif / au moins un jour non saisi / R4-R5).
   - Import rapide par collage (`1. Pseudo 9.8M` ou `Pseudo<TAB>9 800 000`), qui ignore le rang en début de ligne et liste les pseudos inconnus.
   - Livre d'alliance et MVP de la semaine.
   - Indicateurs : total VS de l'alliance, dons, membres avec score, MVP, jours sous l'objectif.
4. **⚔️ Desert Storm** : voir §5.5.
5. **🔮 Prévisions S+1** : avancement de la saisie (« Projection : 3/5 jours »), planning projeté de la semaine suivante, bouton **Valider**, exclus projetés ou définitifs, message de la semaine suivante.

### 6.2 ⚙️ Configuration (officers et owner uniquement)
Sous-onglets : **Membres** (avec en plus la gestion des comptes : inviter, réinitialiser, rôle) · **Alliance & accès** · **VS & dons** (tableau Critère / Objectif / % visé / Plancher, avec la règle et un exemple de compensation recalculés en direct) · **Trains & VIP** · **Desert Storm** (titulaires et remplaçants, bâtiments `Nom ; places`, phases).

### 6.3 Messages à copier
Planning des trains et annonce Desert Storm, avec un bouton « Copier » et **un choix de langue du message indépendant de la langue de l'interface**. Le message des trains rappelle la règle (§5.3).

### 6.4 Langues
- **FR, EN, AR (de droite à gauche, police Noto Sans Arabic), ID, DE.** Le choix est propre à chaque utilisateur et mémorisé dans son profil.
- Jours et dates via `Intl.DateTimeFormat`.
- Les noms de bâtiments et de phases **par défaut** sont stockés en français et traduits à l'affichage (table `BLD_T` du prototype). Les noms personnalisés sont affichés tels quels.

### 6.5 Style
- Thème sombre « militaire / désert » : fond `#12140f`, panneaux `#1b1e17`, accent sable `#d9a441`, équipe B `#5b9bd5`, rouge `#d9584a`, vert `#7fbf6a`. Polices Rajdhani pour les titres et Inter pour le texte. Voir `reference-index.html`.
- **Mobile d'abord** : la plupart des membres consultent sur téléphone.

## 7. API (indicatif)

```
POST /api/auth/login | logout        POST /api/auth/accept-invite
GET  /api/me                          (profil, rôle, membre lié, langue)
GET  /api/week/{wk}                   (vs, dons, trains, livre, mvp, annonces, évaluation partielle)
PUT  /api/week/{wk}/vs                [{member_id, day, points|null}]           officer
POST /api/week/{wk}/vs/import         {day|'don', text}                         officer
PUT  /api/week/{wk}/donations | trains/{day} | book | mvp                      officer
POST /api/week/{wk}/announcements     DELETE /api/announcements/{id}           officer
GET  /api/week/{wk}/forecast          (planning projeté S+1 + exclus)
POST /api/week/{wk}/forecast/validate (écrit les trains de S+1 si le VS est complet)  officer
CRUD /api/members, /api/settings, /api/users/invite                            officer
GET/POST /api/ds/... (événements, inscriptions, validation, répartition, placement)
GET  /api/export?week=...             JSON au format du seed (sauvegarde)
```
Le **calcul des règles (§5) est fait côté serveur** (`src/Rules.php`) et renvoyé déjà calculé. Le front ne recalcule que pour l'aperçu.

## 8. Sécurité et qualité
- Requêtes préparées (PDO), échappement systématique en sortie (les pseudos contiennent des caractères comme `π`, `º`, `İ`, du cyrillique ou de l'arabe : **UTF-8 / utf8mb4 partout**).
- CSRF, limitation des tentatives de connexion, sessions régénérées à la connexion.
- `audit_log` sur toutes les écritures.
- Sauvegarde : un export JSON hebdomadaire (endpoint `export`, déclenché par un cron de l'hébergeur ou une action GitHub programmée).
- Tests : PHPUnit sur `Rules.php` (cas du §5.3, semaine ISO, parsing des nombres, répartition du Desert Storm) et un test d'intégration qui importe le seed et vérifie les exclus de W47.

## 9. Déploiement (GitHub → FTP)
1. Dépôt GitHub privé. Secrets : `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_DIR`.
2. Workflow `deploy.yml` sur push `main` : `composer install --no-dev` → tests → build du front → déploiement FTP du dossier `public/` et de `src/`. Exclure `config.php`, `/tests` et `/seed` de la cible.
3. Premier déploiement : créer la base, lancer `migrations/*.sql`, puis `seed/import_seed.php` une seule fois, protégé et supprimé ensuite. Créer le compte `owner`.
4. HTTPS obligatoire (cookies `Secure`).

## 10. Évolutions envisagées (hors périmètre initial)
- **Import de captures d'écran** du classement (OCR ou modèle vision) → pré-remplissage du VS, à valider par un officer avant enregistrement. Le classement du jeu affiche environ 7 lignes par capture, avec des chevauchements à dédoublonner, et la ligne du joueur connecté répétée en bas de chaque capture.
- Notifications (webhook Discord ou Telegram) à la publication du planning des trains.
- Historique multi-semaines : courbes par joueur, assiduité.

## 11. Critères d'acceptation
- [ ] Les 100 membres et la semaine W47 du seed s'affichent à l'identique du prototype.
- [ ] Le lien d'invitation crée un compte lié au bon pseudo ; un `member` ne voit ni la Configuration ni aucun champ de saisie, et l'API lui renvoie 403 en écriture.
- [ ] La liste « Sous les objectifs » de W47 (sans dons) correspond au calcul du CSV avec un seuil de 90 %.
- [ ] Les cas de test du §5.3 passent.
- [ ] La validation des Prévisions S+1 écrit les trains de W48 en respectant l'exclusion, `avoidRepeat` et `vipMode`.
- [ ] Les 5 langues fonctionnent, avec l'arabe de droite à gauche.
- [ ] Un push sur `main` déploie automatiquement via FTP.
