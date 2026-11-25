<?php
declare(strict_types=1);

/** Sessions PHP, connexion, CSRF et invitations (cahier des charges §3). */
final class Auth
{
    public const ROLES = ['owner', 'officer', 'member'];
    private const MAX_FAILS = 8;          // échecs autorisés…
    private const FAIL_WINDOW = 900;      // … par IP sur 15 minutes
    private const INVITE_TTL = 7 * 86400; // 7 jours

    public function __construct(private Db $db) {}

    public static function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) return;
        $cfg = app_config();
        $secure = (bool)($cfg['secure_cookies'] ?? true);
        // Connexion persistante : le cookie survit à la fermeture du navigateur / de la PWA,
        // et le délai repart de zéro à chaque visite (déconnexion seulement après N jours sans visite).
        $lifetime = max(1, (int)($cfg['session_days'] ?? 30)) * 86400;
        ini_set('session.gc_maxlifetime', (string)$lifetime);
        // Fichiers de session à nous : le dossier temporaire partagé de l'hébergeur est purgé après 24 min.
        $dir = APP_ROOT . '/data/sessions';
        if (!is_dir($dir) && @mkdir($dir, 0700, true))
            @file_put_contents($dir . '/.htaccess', "Require all denied\n");
        if (is_dir($dir) && is_writable($dir)) session_save_path($dir);
        session_name('lwhq');
        $params = ['path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax'];
        session_set_cookie_params(['lifetime' => $lifetime] + $params);
        ini_set('session.use_strict_mode', '1');
        session_start();
        // Prolonge le cookie à chaque requête d'un membre connecté (PHP ne le renvoie sinon qu'à la création).
        if (!empty($_SESSION['uid']) && !headers_sent())
            setcookie(session_name(), session_id(), ['expires' => time() + $lifetime] + $params);
    }

    public function user(): ?array
    {
        $id = $_SESSION['uid'] ?? null;
        if (!$id) return null;
        $u = $this->db->one('SELECT id, member_id, login, role, lang FROM users WHERE id = ?', [$id]);
        if (!$u) { $_SESSION = []; return null; }
        $u['id'] = (int)$u['id'];
        return $u;
    }

    /** « Voir comme » : pseudo du membre que le propriétaire est en train de visualiser (lecture seule), ou null. */
    public static function impersonating(): ?string
    {
        $m = $_SESSION['imp'] ?? null;
        return is_string($m) && $m !== '' ? $m : null;
    }

    public static function setImpersonation(?string $memberId): void
    {
        if ($memberId === null) unset($_SESSION['imp']); else $_SESSION['imp'] = $memberId;
    }

    public static function isOfficer(?array $u): bool { return $u !== null && in_array($u['role'], ['owner', 'officer'], true); }

    public static function csrf(): string
    {
        if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
        return $_SESSION['csrf'];
    }

    public static function checkCsrf(): void
    {
        $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (empty($_SESSION['csrf']) || !is_string($sent) || !hash_equals($_SESSION['csrf'], $sent)) throw new ApiError('err_csrf', 403);
    }

    private static function ip(): string { return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45); }

    public function login(string $login, string $pass): array
    {
        $ip = self::ip();
        $this->db->run('DELETE FROM login_attempts WHERE at < ?', [time() - self::FAIL_WINDOW]);
        $fails = (int)$this->db->value('SELECT COUNT(*) FROM login_attempts WHERE ip = ?', [$ip]);
        if ($fails >= self::MAX_FAILS) throw new ApiError('err_too_many', 429);

        $u = $this->db->one('SELECT * FROM users WHERE LOWER(login) = LOWER(?)', [trim($login)]);
        if (!$u || $u['pass_hash'] === '' || !password_verify($pass, $u['pass_hash'])) {
            $this->db->run('INSERT INTO login_attempts (ip, login, at) VALUES (?,?,?)', [$ip, mb_substr($login, 0, 64), time()]);
            throw new ApiError('err_login', 401);
        }
        if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT))
            $this->db->run('UPDATE users SET pass_hash=? WHERE id=?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
        $this->db->run('UPDATE users SET last_login=? WHERE id=?', [now_iso(), $u['id']]);
        $this->db->run('DELETE FROM login_attempts WHERE ip = ?', [$ip]);
        $this->openSession((int)$u['id']);
        return $this->user();
    }

    private function openSession(int $uid): void
    {
        session_regenerate_id(true);
        $_SESSION = ['uid' => $uid, 'csrf' => bin2hex(random_bytes(32))];
    }

    public function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', ['expires' => time() - 42000, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']);
        }
        session_destroy();
    }

    public static function validPassword(string $p): bool { return mb_strlen($p) >= 8 && mb_strlen($p) <= 200; }

    public static function validLogin(string $l): bool { return (bool)preg_match('/^[\p{L}\p{N}._\- ]{3,40}$/u', $l); }

    /**
     * Crée un lien d'invitation à usage unique (32 octets, 7 jours).
     * Pour un membre déjà doté d'un compte, le lien sert à redéfinir le mot de passe.
     * Les invitations précédentes du même membre sont annulées.
     */
    public function createInvite(?string $memberId, string $role, int $by, ?int $userId = null): string
    {
        if (!in_array($role, self::ROLES, true)) throw new ApiError('err_bad_request');
        if ($memberId !== null && $userId === null)
            $userId = ($v = $this->db->value('SELECT id FROM users WHERE member_id = ?', [$memberId])) ? (int)$v : null;
        if ($memberId !== null) $this->db->run('DELETE FROM invites WHERE member_id = ? AND used_at IS NULL', [$memberId]);
        if ($userId !== null) $this->db->run('DELETE FROM invites WHERE user_id = ? AND used_at IS NULL', [$userId]);
        $token = bin2hex(random_bytes(32));
        $this->db->run('INSERT INTO invites (token_hash, member_id, user_id, role, expires_at, created_by) VALUES (?,?,?,?,?,?)',
            [hash('sha256', $token), $memberId, $userId, $role, date('c', time() + self::INVITE_TTL), $by]);
        return $token;
    }

    /** Informations d'une invitation valide (pour pré-remplir le formulaire). */
    public function inviteInfo(string $token): array
    {
        $inv = $this->validInvite($token);
        $member = $inv['member_id'] ? $this->db->one('SELECT name FROM members WHERE id=?', [$inv['member_id']]) : null;
        $user = $inv['user_id'] ? $this->db->one('SELECT login FROM users WHERE id=?', [$inv['user_id']]) : null;
        return ['member' => $member['name'] ?? null, 'login' => $user['login'] ?? null, 'reset' => $user !== null, 'role' => $inv['role']];
    }

    private function validInvite(string $token): array
    {
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) throw new ApiError('err_invite', 404);
        $inv = $this->db->one('SELECT * FROM invites WHERE token_hash = ?', [hash('sha256', $token)]);
        if (!$inv || $inv['used_at'] !== null || strtotime($inv['expires_at']) < time()) throw new ApiError('err_invite', 404);
        return $inv;
    }

    public function acceptInvite(string $token, string $login, string $pass, string $lang): array
    {
        if (!self::validPassword($pass)) throw new ApiError('err_password');
        $uid = $this->db->tx(function () use ($token, $login, $pass, $lang) {
            $inv = $this->validInvite($token);
            $hash = password_hash($pass, PASSWORD_DEFAULT);
            if ($inv['user_id']) {
                $uid = (int)$inv['user_id'];
                $this->db->run('UPDATE users SET pass_hash=? WHERE id=?', [$hash, $uid]);
            } else {
                $login = trim($login);
                if (!self::validLogin($login)) throw new ApiError('err_login_format');
                if ($this->db->value('SELECT 1 FROM users WHERE LOWER(login)=LOWER(?)', [$login])) throw new ApiError('err_login_taken', 409);
                if ($inv['member_id'] && $this->db->value('SELECT 1 FROM users WHERE member_id=?', [$inv['member_id']])) throw new ApiError('err_invite', 409);
                $this->db->run('INSERT INTO users (member_id, login, pass_hash, role, lang, created_at) VALUES (?,?,?,?,?,?)',
                    [$inv['member_id'], $login, $hash, $inv['role'], $lang, now_iso()]);
                $uid = (int)$this->db->pdo->lastInsertId();
            }
            $this->db->run('UPDATE invites SET used_at=? WHERE token_hash=?', [now_iso(), $inv['token_hash']]);
            return $uid;
        });
        $this->openSession($uid);
        return $this->user();
    }

    /** Création directe d'un compte (installation : compte owner). */
    public function createUser(string $login, string $pass, string $role, ?string $memberId, string $lang = 'fr'): int
    {
        if (!self::validLogin($login)) throw new ApiError('err_login_format');
        if (!self::validPassword($pass)) throw new ApiError('err_password');
        $this->db->run('INSERT INTO users (member_id, login, pass_hash, role, lang, created_at) VALUES (?,?,?,?,?,?)',
            [$memberId, $login, password_hash($pass, PASSWORD_DEFAULT), $role, $lang, now_iso()]);
        return (int)$this->db->pdo->lastInsertId();
    }
}
