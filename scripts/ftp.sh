#!/bin/bash
# Accès FTP depuis le Mac.
#   - mot de passe : Trousseau macOS (jamais écrit dans un fichier ni sur la ligne de commande)
#   - réglages     : .env.ftp à la racine du projet (ignoré par git)
#
#   scripts/ftp.sh setup          enregistre serveur, identifiant, dossiers + mot de passe
#   scripts/ftp.sh test           teste la connexion et liste les dossiers distants
#   scripts/ftp.sh deploy         lance les tests puis envoie le site (même arborescence que GitHub Actions)
#   scripts/ftp.sh password       copie le mot de passe dans le presse-papiers 45 s (pour le secret GitHub)
#   scripts/ftp.sh forget         supprime le mot de passe du Trousseau
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONF="$ROOT/.env.ftp"
KC_SERVICE="lastwar-dashboard-ftp"
PHP="${PHP:-$(command -v php || echo /Applications/XAMPP/xamppfiles/bin/php)}"

die() { echo "✗ $*" >&2; exit 1; }
ok()  { echo "✓ $*"; }

load() {
  [ -f "$CONF" ] || die "Aucun réglage : lancez d'abord  scripts/ftp.sh setup"
  # shellcheck disable=SC1090
  . "$CONF"
  : "${FTP_SERVER:?}" "${FTP_USERNAME:?}"
  FTP_PROTOCOL="$(echo "${FTP_PROTOCOL:-ftps}" | tr "[:upper:]" "[:lower:]")"
  FTP_DIR="${FTP_DIR:-}"
  FTP_WEB_SUBDIR="${FTP_WEB_SUBDIR:-www}"
}

# ask VAR "question" défaut
ask() {
  local cur="${!1:-$3}" ans
  read -r -p "$2 [${cur}] : " ans
  printf -v "$1" '%s' "${ans:-$cur}"
}

password() {
  security find-generic-password -s "$KC_SERVICE" -a "$FTP_USERNAME" -w 2>/dev/null \
    || die "Mot de passe absent du Trousseau : lancez  scripts/ftp.sh setup"
}

# Prépare curl : identifiants dans un fichier netrc temporaire (mode 600), effacé à la sortie.
curl_init() {
  local pw esc
  pw="$(password)"
  esc="${pw//\\/\\\\}"; esc="${esc//\"/\\\"}"
  NETRC="$(mktemp -t lwftp)"
  trap 'rm -f "$NETRC"; [ -n "${STAGE:-}" ] && rm -rf "$STAGE"' EXIT
  printf 'machine %s\nlogin %s\npassword "%s"\n' "$FTP_SERVER" "$FTP_USERNAME" "$esc" > "$NETRC"
  CURL=(curl --silent --show-error --fail --netrc-file "$NETRC" --connect-timeout 20)
  case "$FTP_PROTOCOL" in
    ftps) CURL+=(--ssl-reqd) ;;                 # FTP + TLS explicite (recommandé)
    ftp)  echo "⚠ FTP sans chiffrement : le mot de passe circule en clair." ;;
    *)    die "FTP_PROTOCOL doit valoir ftps ou ftp" ;;
  esac
  [ "${FTP_TLS_INSECURE:-0}" = 1 ] && CURL+=(--insecure)
  # Dossier relatif à l'accueil FTP ; un chemin absolu (/home/...) est encodé %2F pour curl.
  local d="${FTP_DIR#./}"
  case "$d" in
    /*) BASE="ftp://$FTP_SERVER/%2F${d#/}" ;;
    *)  BASE="ftp://$FTP_SERVER/$d" ;;
  esac
  BASE="${BASE%/}/"
  HOME_URL="ftp://$FTP_SERVER/"
}

cmd_setup() {
  [ -f "$CONF" ] && . "$CONF"
  echo "Réglages FTP (o2switch : cPanel → « Comptes FTP » → « Configurer le client FTP »)."
  echo "Entrée = garder la valeur entre crochets."
  ask FTP_SERVER     "Serveur FTP (nom du serveur o2switch, ex. xxxx.o2switch.net)" ""
  ask FTP_USERNAME   "Identifiant FTP (votre identifiant cPanel, ou compte@domaine)" ""
  ask FTP_PROTOCOL   "Protocole (ftps recommandé, ou ftp)" "ftps"
  ask FTP_DIR        "Dossier de l'application, relatif à l'accueil FTP, avec / final" "lastwar/"
  ask FTP_WEB_SUBDIR "Dossier web à l'intérieur (racine du sous-domaine)" "www"
  [ -n "$FTP_SERVER" ] && [ -n "$FTP_USERNAME" ] || die "Serveur et identifiant obligatoires."
  ( umask 077
    { echo "# Réglages FTP locaux (pas de mot de passe ici : il est dans le Trousseau macOS)"
      printf 'FTP_SERVER=%q\nFTP_USERNAME=%q\nFTP_PROTOCOL=%q\nFTP_DIR=%q\nFTP_WEB_SUBDIR=%q\n' \
        "$FTP_SERVER" "$FTP_USERNAME" "$FTP_PROTOCOL" "$FTP_DIR" "$FTP_WEB_SUBDIR"
    } > "$CONF" )
  ok "Réglages enregistrés dans .env.ftp"
  echo "Tapez maintenant le mot de passe FTP (deux fois ; rien ne s'affiche, c'est normal) :"
  security add-generic-password -U -s "$KC_SERVICE" -a "$FTP_USERNAME" -l "Last War Dashboard FTP" -w
  ok "Mot de passe rangé dans le Trousseau (élément « Last War Dashboard FTP »)"
  echo "Étape suivante :  scripts/ftp.sh test"
}

cmd_test() {
  load; curl_init
  echo "Connexion à $FTP_SERVER ($FTP_PROTOCOL) en tant que ${FTP_USERNAME}…"
  local list
  list="$("${CURL[@]}" --list-only "$HOME_URL")" || die "Échec de connexion (identifiants, serveur ou protocole). Avec ftps, essayez le nom du serveur o2switch plutôt que ftp.votre-domaine."
  ok "Connexion réussie. Accueil FTP :"
  echo "$list" | grep -v '^\.\{1,2\}$' | sed 's/^/    /'
  if list="$("${CURL[@]}" --list-only "$BASE" 2>/dev/null)"; then
    ok "Dossier de l'application ${FTP_DIR} :"
    echo "$list" | grep -v '^\.\{1,2\}$' | sed 's/^/    /'
    echo "$list" | grep -qx 'config.php' && ok "config.php présent" || echo "  → config.php absent : à créer avant d'ouvrir install.php (voir README)."
  else
    echo "  → ${FTP_DIR} n'existe pas encore : il sera créé au premier  scripts/ftp.sh deploy"
  fi
}

cmd_deploy() {
  load
  if [ "${1:-}" != "--skip-tests" ]; then
    echo "Tests…"; "$PHP" "$ROOT/tests/run.php" | tail -1 || die "Tests en échec : rien n'a été envoyé."
  fi
  if [ -n "$(git -C "$ROOT" status --porcelain 2>/dev/null)" ]; then
    echo "⚠ Des modifications ne sont pas commitées : c'est la version locale qui sera publiée."
  fi
  STAGE="$(mktemp -d -t lwstage)"
  cp -R "$ROOT/src" "$ROOT/migrations" "$STAGE/"
  if [ "$FTP_WEB_SUBDIR" = "." ]; then cp -R "$ROOT/public/." "$STAGE/"
  else mkdir -p "$STAGE/$FTP_WEB_SUBDIR"; cp -R "$ROOT/public/." "$STAGE/$FTP_WEB_SUBDIR/"; fi
  cp "$ROOT/config.example.php" "$STAGE/"
  # version affichée dans le menu du compte : commit (+ « modifié » s'il reste des changements non commités) et date
  local dirty=""; [ -n "$(git -C "$ROOT" status --porcelain 2>/dev/null)" ] && dirty="+modifié"
  local appv; appv="$(tr -d ' \n' < "$ROOT/APP_VERSION" 2>/dev/null || echo 0.0.0)"
  echo "${appv} · $(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo local)${dirty} · $(date '+%Y-%m-%d %H:%M')" > "$STAGE/VERSION"
  # PWA : un nouveau déploiement = un nouveau cache côté téléphones
  local sw="$STAGE/$FTP_WEB_SUBDIR/sw.js"; [ "$FTP_WEB_SUBDIR" = "." ] && sw="$STAGE/sw.js"
  sed -i '' "s/__BUILD__/v${appv}-$(date +%Y%m%d%H%M%S)/" "$sw"
  # jamais envoyés : secrets, base, seed, tests, fichiers système
  find "$STAGE" \( -name config.php -o -name '.DS_Store' -o -name '.git*' -o -name '*.sqlite' -o -name '*.sqlite3' -o -name '*.sqlite-*' -o -name '*.db' \) -exec rm -rf {} +
  local bad
  bad="$(cd "$STAGE" && find . -type f \( -name '*.json' -o -name '*.csv' \))"
  [ -z "$bad" ] || die "Fichiers de données inattendus, envoi annulé : $bad"

  if [ "${DRY_RUN:-0}" = 1 ]; then
    (cd "$STAGE" && find . -type f | sort); ok "DRY_RUN : rien n'a été envoyé."; return
  fi
  curl_init
  local args=() n=0 f
  while IFS= read -r f; do
    args+=(-T "$STAGE/$f" "$BASE$f"); n=$((n+1))
  done < <(cd "$STAGE" && find . -type f | sed 's|^\./||' | sort)
  echo "Envoi de ${n} fichiers vers ${FTP_DIR}…"
  "${CURL[@]}" --ftp-create-dirs "${args[@]}" || die "Échec de l'envoi."
  ok "Publication terminée ($(cat "$STAGE/VERSION"))."
}

cmd_password() {
  load
  password | tr -d '\n' | pbcopy
  ok "Mot de passe copié : collez-le dans le secret GitHub FTP_PASSWORD (effacé du presse-papiers dans 45 s)."
  ( sleep 45; pbcopy < /dev/null ) >/dev/null 2>&1 &
}

cmd_forget() {
  load
  security delete-generic-password -s "$KC_SERVICE" -a "$FTP_USERNAME" >/dev/null && ok "Mot de passe supprimé du Trousseau."
}

case "${1:-}" in
  setup)    cmd_setup ;;
  test)     cmd_test ;;
  deploy)   shift; cmd_deploy "$@" ;;
  password) cmd_password ;;
  forget)   cmd_forget ;;
  *) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
