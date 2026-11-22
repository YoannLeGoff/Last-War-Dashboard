<?php
declare(strict_types=1);

/**
 * Installation (premier déploiement) : crée les tables, importe éventuellement un export JSON
 * (le seed, envoyé depuis ce formulaire, jamais stocké sur le serveur) et crée le compte owner.
 *
 * Protégé par 'setup_token' dans config.php. Une fois le compte owner créé, la page refuse de resservir :
 * videz ensuite 'setup_token' (ou supprimez ce fichier).
 */
require is_file(__DIR__ . '/../src/bootstrap.php') ? __DIR__ . '/../src/bootstrap.php' : __DIR__ . '/src/bootstrap.php';

header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$cfg = app_config();
$token = (string)($cfg['setup_token'] ?? '');
$msg = []; $err = null;

$page = function (string $body) use ($h) {
    echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Installation — QG Alliance</title>'
        . '<style>body{background:#12140f;color:#e9e6d8;font:15px/1.5 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 16px}h1{color:#f0c46a}'
        . 'input,button{font:inherit;padding:8px;border-radius:6px;border:1px solid #343a2c;background:#14170f;color:#e9e6d8;width:100%;box-sizing:border-box;margin:4px 0 12px}'
        . 'button{background:#d9a441;color:#1a1405;font-weight:700;cursor:pointer}.e{color:#d9584a}.ok{color:#7fbf6a}label{font-size:13px;color:#9a9a86}</style></head><body>'
        . '<h1>🛡️ Installation — QG Alliance</h1>' . $body . '</body></html>';
    exit;
};

if (strlen($token) < 16) $page('<p class="e">Installation désactivée. Définissez <code>setup_token</code> (16 caractères minimum) dans <code>config.php</code>.</p>');

try {
    $db = app_db();
    if ($db->installed() && $db->value("SELECT 1 FROM users WHERE role='owner'")) {
        $page('<p class="ok">✔ Déjà installé (un compte owner existe).</p><p>Videz <code>setup_token</code> dans <code>config.php</code> ou supprimez <code>install.php</code>.</p><p><a href="./" style="color:#f0c46a">→ Ouvrir le tableau de bord</a></p>');
    }
} catch (Throwable $e) {
    $page('<p class="e">Connexion à la base impossible : ' . $h($e->getMessage()) . '</p>');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    try {
        if (!hash_equals($token, (string)($_POST['setup_token'] ?? ''))) throw new RuntimeException('Jeton d\'installation incorrect.');
        $msg[] = 'Tables : ' . implode(', ', $db->migrate(APP_ROOT . '/migrations'));
        $store = new Store($db);
        if (!empty($_FILES['seed']['tmp_name']) && is_uploaded_file($_FILES['seed']['tmp_name'])) {
            $d = json_decode((string)file_get_contents($_FILES['seed']['tmp_name']), true);
            if (!is_array($d) || !isset($d['members'])) throw new RuntimeException('Fichier JSON invalide.');
            $n = $store->importSeed($d);
            $msg[] = "Import : {$n['members']} membres, {$n['weeks']} semaine(s), {$n['vs']} scores VS, {$n['ds']} Desert Storm.";
        }
        $login = trim((string)($_POST['login'] ?? ''));
        $member = trim((string)($_POST['member'] ?? ''));
        $mid = $member !== '' ? Rules::findMember($store->members(), $member) : null;
        if ($member !== '' && $mid === null) $msg[] = "⚠ Pseudo « {$member} » introuvable : compte créé sans membre rattaché.";
        (new Auth($db))->createUser($login, (string)($_POST['password'] ?? ''), 'owner', $mid);
        $msg[] = "Compte owner « {$login} » créé.";
        $page('<p class="ok">✔ Installation terminée.</p><ul><li>' . implode('</li><li>', array_map($h, $msg)) . '</li></ul>'
            . '<p class="e"><b>Important :</b> videz maintenant <code>setup_token</code> dans <code>config.php</code>.</p><p><a href="./" style="color:#f0c46a">→ Se connecter</a></p>');
    } catch (ApiError $e) {
        $err = ['err_login_format' => 'Identifiant : 3 à 40 caractères (lettres, chiffres, espace, . _ -).', 'err_password' => 'Mot de passe : 8 caractères minimum.'][$e->key] ?? $e->key;
    } catch (Throwable $e) {
        $err = $e->getMessage();
    }
}

$page(($err ? '<p class="e">' . $h($err) . '</p>' : '') . ($msg ? '<ul><li>' . implode('</li><li>', array_map($h, $msg)) . '</li></ul>' : '') . '
<form method="post" enctype="multipart/form-data">
  <label>Jeton d\'installation (setup_token de config.php)</label><input name="setup_token" type="password" required>
  <label>Export JSON à importer (facultatif, ex. lastwar-data-2026-W47.json)</label><input name="seed" type="file" accept=".json,application/json">
  <label>Identifiant du compte owner</label><input name="login" required minlength="3" maxlength="40" value="' . $h($_POST['login'] ?? '') . '">
  <label>Mot de passe (8 caractères minimum)</label><input name="password" type="password" required minlength="8">
  <label>Votre pseudo dans l\'alliance (facultatif, pour « Ma semaine »)</label><input name="member" value="' . $h($_POST['member'] ?? '') . '">
  <button>Installer</button>
</form>');
