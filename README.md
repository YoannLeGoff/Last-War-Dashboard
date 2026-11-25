# Last War Dashboard — QG Alliance

Tableau de bord d'alliance pour **Last War: Survival** : trains & VIP, résultats VS, livre d'alliance, Desert Storm, prévisions de la semaine suivante.
PHP 8.2 + SQLite ou MySQL/MariaDB, front en JavaScript sans dépendance, déploiement FTP depuis le Mac (`scripts/ftp.sh`).

Spécification complète : [CAHIER-DES-CHARGES.md](CAHIER-DES-CHARGES.md). Prototype de référence (visuel et textes) : [reference-index.html](reference-index.html).

## Arborescence

```
public/              racine web : index.html, assets/, api/index.php, install.php
src/                 PHP : Rules.php (règles métier), Store.php (données), Auth.php, Api.php, Db.php
migrations/          schéma SQL (sqlite / mysql)
seed/import_seed.php import d'un export JSON (le fichier JSON lui-même n'est JAMAIS commité)
tests/               php tests/run.php
.github/workflows/   tests (+ déploiement FTP à la demande)
APP_VERSION          numéro de version courant (X.Y.Z) — voir CHANGELOG.md
```

## Versions

Numérotation **X.Y.Z** : Z = correctif, Y = nouvelle fonctionnalité, X = changement majeur. Historique : [CHANGELOG.md](CHANGELOG.md).

Pour une nouvelle version : mettre à jour `APP_VERSION` et `CHANGELOG.md`, commiter, poser le tag (`git tag -a v1.3.0 -m "…"`, `git push origin main --tags`), puis `scripts/ftp.sh deploy`.
L'application affiche la version publiée dans le menu du compte (« 1.2.1 · e17842e · date ») ; « +modifié » signale une publication qui contient des changements non commités.

## Données personnelles

Le dépôt est public : **aucune donnée de l'alliance n'y est versionnée**. `.gitignore` exclut `config.php`, `data/` (base SQLite), `seed/*.json`, `seed/*.csv` et le dossier des exports.

## Développement local (XAMPP)

```bash
cp config.example.php config.php            # puis 'secure_cookies' => false en local
cp chemin/vers/lastwar-data-2026-W47.json seed/
php seed/import_seed.php --owner=admin --password='un-mot-de-passe' --member='MonPseudo'
php -S 127.0.0.1:8088 -t public             # → http://127.0.0.1:8088
php tests/run.php                           # tests des règles (+ contrôle du seed W47 si présent)
```
Avec XAMPP, `php` = `/Applications/XAMPP/xamppfiles/bin/php`.

## Déploiement FTP automatique

Chaque push sur `main` lance les tests ; l'envoi FTP par GitHub ne se fait qu'à la demande (Actions → *Run workflow*) ([deploy.yml](.github/workflows/deploy.yml)). La publication habituelle se fait depuis le Mac (ci-dessous).

1. **GitHub → Settings → Secrets and variables → Actions → Secrets** : `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_DIR` (dossier FTP qui *contient* le dossier web, avec `/` final).
2. **Variables** (facultatif) : `FTP_WEB_SUBDIR` = nom du dossier web chez l'hébergeur (`www` par défaut, `public_html`…, ou `.` si seule la racine web est accessible) ; `FTP_PROTOCOL` = `ftp` / `ftps`.
3. Résultat sur le serveur :
   ```
   FTP_DIR/
     www/        ← contenu de public/
     src/  migrations/  config.example.php
     config.php  data/   ← créés par vous, jamais écrasés
   ```

### Depuis le Mac (test et publication manuelle)
`scripts/ftp.sh` garde le mot de passe dans le **Trousseau macOS** et les autres réglages dans `.env.ftp` (ignoré par git) :
```bash
scripts/ftp.sh setup      # serveur, identifiant, dossiers, puis mot de passe (saisi masqué)
scripts/ftp.sh test       # connexion + contenu des dossiers distants
scripts/ftp.sh deploy     # tests puis envoi (DRY_RUN=1 pour voir la liste sans envoyer)
scripts/ftp.sh password   # copie le mot de passe 45 s pour le coller dans le secret GitHub
```

### o2switch
- cPanel → **Domaines** (ou Sous-domaines) : créer par ex. `qg.votre-domaine.fr` avec la racine `lastwar/www`. Activer le certificat (AutoSSL / Let's Encrypt).
- cPanel → **Sélecteur de version PHP** : 8.2 ou plus pour ce domaine.
- Serveur FTP : le nom du serveur o2switch indiqué dans cPanel (certificat TLS valide), protocole `ftps`, identifiant cPanel.
- GitHub : `FTP_DIR` = `lastwar/`, variables `FTP_WEB_SUBDIR` = `www` et `FTP_PROTOCOL` = `ftps`.

### Premier déploiement
1. Sur le serveur, copier `config.example.php` en `config.php` ; choisir `sqlite` ou renseigner MySQL ; mettre un `setup_token` (≥ 16 caractères).
2. Ouvrir `https://votre-site/install.php` : jeton, export JSON (facultatif), compte owner.
3. **Vider `setup_token`** ensuite. HTTPS obligatoire (cookies `Secure`).

### Sauvegarde
`GET /api/?r=export` (officer connecté, ou en-tête `X-Export-Key` égal à `export_key` de `config.php`, 24 caractères minimum) renvoie un JSON au format du seed.

## Comptes et rôles
- **owner** : tout, y compris nommer ou rétrograder les R4/R5.
- **officer** (R4/R5) : saisie, validations, configuration, invitations des membres.
- **member** : consultation, « Ma semaine », inscription au Desert Storm.

Un officer crée un **lien d'invitation** à usage unique (7 jours) depuis *Configuration → Membres → Compte* ; le même bouton sert pour un mot de passe oublié.

Mot de passe perdu sans autre compte propriétaire (en local) : `php scripts/reset-password.php <identifiant>` (saisie masquée, ligne de commande uniquement).
Toutes les autorisations sont vérifiées côté serveur (CSRF, sessions régénérées, limitation des tentatives de connexion, journal `audit_log`).
