<?php
declare(strict_types=1);
/**
 * Réinitialise le mot de passe d'un compte, en ligne de commande uniquement.
 *   php scripts/reset-password.php admin
 * Le nouveau mot de passe est saisi masqué (deux fois) ; il n'apparaît ni à l'écran ni dans l'historique.
 * Agit sur la base définie dans config.php (data/app.sqlite en local).
 */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../src/bootstrap.php';

$login = trim((string)($argv[1] ?? ''));
if ($login === '') { fwrite(STDERR, "Usage : php scripts/reset-password.php <identifiant>\n"); exit(1); }

$db = app_db();
$u = $db->one('SELECT id, login, role FROM users WHERE LOWER(login) = LOWER(?)', [$login]);
if (!$u) {
    fwrite(STDERR, "Aucun compte « $login ». Comptes existants :\n");
    foreach ($db->run('SELECT login, role FROM users ORDER BY id')->fetchAll() as $r) fwrite(STDERR, "  - {$r['login']} ({$r['role']})\n");
    exit(1);
}

function ask_hidden(string $prompt): string
{
    echo $prompt;
    $tty = stream_isatty(STDIN);
    if ($tty) shell_exec('stty -echo');
    $v = fgets(STDIN);
    if ($tty) { shell_exec('stty echo'); echo "\n"; }
    return rtrim((string)$v, "\r\n");
}

echo "Compte : {$u['login']} ({$u['role']})\n";
$p1 = ask_hidden('Nouveau mot de passe (8 caractères min.) : ');
if (!Auth::validPassword($p1)) { fwrite(STDERR, "Mot de passe trop court (8 caractères minimum).\n"); exit(1); }
if (ask_hidden('Confirmer : ') !== $p1) { fwrite(STDERR, "Les deux saisies ne correspondent pas. Rien n'a changé.\n"); exit(1); }

$db->run('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($p1, PASSWORD_DEFAULT), $u['id']]);
$db->run('DELETE FROM login_attempts WHERE LOWER(login) = LOWER(?)', [$u['login']]);
(new Store($db))->audit(null, 'password.reset_cli', ['login' => $u['login']]);
echo "Mot de passe de « {$u['login']} » réinitialisé. Vous pouvez vous connecter.\n";
