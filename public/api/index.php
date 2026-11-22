<?php
declare(strict_types=1);

/**
 * API JSON, point d'entrée unique : /api/?r=<route>
 *   GET  me | state | audit (propriétaire) | brand | logo | manifest | invite&token=… | export[&week=…]
 *   POST login | logout | accept-invite | op   (écritures : en-tête X-CSRF-Token obligatoire)
 */
// src/ à côté du dossier web (normal) ou dedans (hébergeur sans accès au-dessus de la racine web)
require is_file(__DIR__ . '/../../src/bootstrap.php') ? __DIR__ . '/../../src/bootstrap.php' : __DIR__ . '/../src/bootstrap.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function out(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > 600000) throw new ApiError('err_bad_request', 413);
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

try {
    $db = app_db();
    if (!$db->installed()) out(['error' => 'err_not_installed'], 503);
    Auth::startSession();
    $auth = new Auth($db);
    $api = new Api($db, $auth);
    $route = (string)($_GET['r'] ?? '');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'POST' && $route !== 'login' && $route !== 'accept-invite') Auth::checkCsrf();

    switch ("$method $route") {
        case 'GET me': {
            $u = $auth->user();
            if (!$u) out(['error' => 'err_auth', 'csrf' => Auth::csrf()], 401);
            out(['me' => $u, 'csrf' => Auth::csrf()]);
        }
        case 'POST login': {
            $b = body();
            $store = new Store($db);
            try { $u = $auth->login((string)($b['login'] ?? ''), (string)($b['password'] ?? '')); }
            catch (ApiError $e) { $store->audit(null, 'login.fail', ['login' => mb_substr((string)($b['login'] ?? ''), 0, 40), 'why' => $e->key]); throw $e; }
            $store->audit((int)$u['id'], 'login', ['login' => $u['login']]);
            out(['me' => $u, 'csrf' => Auth::csrf()]);
        }
        case 'POST logout':
            if ($cur = $auth->user()) (new Store($db))->audit((int)$cur['id'], 'logout', []);
            $auth->logout();
            out(['ok' => true]);
        case 'GET brand':   // nom, devise, couleur, logo : affichés aussi sur la page de connexion
            out(Branding::public(new Store($db)));
        case 'GET manifest':
            header('Content-Type: application/manifest+json; charset=utf-8');
            header('Cache-Control: public, max-age=3600');
            echo json_encode(Branding::manifest(new Store($db)), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        case 'GET logo':
            Branding::serve(new Store($db));
        case 'GET invite':
            out($auth->inviteInfo((string)($_GET['token'] ?? '')));
        case 'POST accept-invite': {
            $b = body();
            $lang = in_array($b['lang'] ?? '', Api::LANGS, true) ? $b['lang'] : 'fr';
            $u = $auth->acceptInvite((string)($b['token'] ?? ''), (string)($b['login'] ?? ''), (string)($b['password'] ?? ''), $lang);
            (new Store($db))->audit((int)$u['id'], 'invite.accept', ['login' => $u['login'], 'member' => (string)($u['member_id'] ?? '')]);
            out(['me' => $u, 'csrf' => Auth::csrf()]);
        }
        case 'GET export': {
            // sauvegarde : un officer connecté, ou une tâche planifiée munie de la clé export_key
            $key = (string)(app_config()['export_key'] ?? '');
            $sent = (string)($_SERVER['HTTP_X_EXPORT_KEY'] ?? '');
            $byKey = $key !== '' && strlen($key) >= 24 && hash_equals($key, $sent);
            if (!$byKey && !Auth::isOfficer($auth->user())) out(['error' => 'w_denied'], 403);
            $wk = isset($_GET['week']) && Rules::isValidWeek((string)$_GET['week']) ? (string)$_GET['week'] : null;
            $who = $auth->user();
            (new Store($db))->audit($who ? (int)$who['id'] : null, 'export', ['week' => $wk ?? 'tout', 'byKey' => $byKey]);
            header('Content-Disposition: attachment; filename="lastwar-data-' . ($wk ?? date('Y-m-d')) . '.json"');
            out((new Store($db))->export($wk));
        }
    }

    $u = $auth->user();
    if (!$u) out(['error' => 'err_auth'], 401);

    switch ("$method $route") {
        case 'GET state':
            out($api->state($u));
        case 'GET audit': {
            // journal d'audit : propriétaire uniquement (même pendant un « voir comme »)
            if (($u['role'] ?? '') !== 'owner') out(['error' => 'w_denied'], 403);
            $before = isset($_GET['before']) && ctype_digit((string)$_GET['before']) ? (int)$_GET['before'] : null;
            $cat = in_array($_GET['cat'] ?? '', ['access', 'entry', 'admin', 'denied'], true) ? (string)$_GET['cat'] : '';
            out((new Store($db))->auditList($before, 100, $cat, mb_substr(trim((string)($_GET['q'] ?? '')), 0, 60)));
        }
        case 'POST op': {
            $b = body();
            out($api->op($u, (string)($b['op'] ?? ''), $b));
        }
    }
    out(['error' => 'err_bad_request'], 404);
} catch (ApiError $e) {
    out(['error' => $e->key] + $e->extra, $e->status);
} catch (Throwable $e) {
    error_log('[lastwar-hq] ' . $e);
    out(['error' => 'w_err'], 500);
}
