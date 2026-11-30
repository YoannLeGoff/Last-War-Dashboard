<?php
declare(strict_types=1);

/**
 * Lecture / écriture des données de l'alliance.
 * L'état renvoyé au front reprend la forme du prototype (settings, members, weeks, ds).
 */
final class Store
{
    public const BOOK_CATS = ['mvp', 'don', 'grind', 'dsA', 'dsB', 'doom', 'crush', 'destroy', 'exmvp'];
    public const PREFS = ['A', 'B', 'AB', 'X'];

    public function __construct(private Db $db) {}

    /* ======================= lecture ======================= */

    public function settings(): array
    {
        $s = default_settings();
        foreach ($this->db->all('SELECT k, v FROM settings') as $r) $s[$r['k']] = json_decode($r['v'], true);
        return $s;
    }

    public function members(): array
    {
        $out = [];
        foreach ($this->db->all('SELECT * FROM members ORDER BY name') as $r) {
            $out[$r['id']] = ['name' => $r['name'], 'rank' => $r['rank_code'], 'power' => (int)$r['power'], 'hq' => (int)($r['hq'] ?? 0), 'active' => (bool)$r['active'], 'note' => (string)$r['note']];
        }
        return $out;
    }

    /** Toutes les semaines (vs, don, train, trainPub, book, weekMvp, ann). */
    public function weeks(): array
    {
        $W = [];
        $w = function (string $k) use (&$W) { if (!isset($W[$k])) $W[$k] = ['vs' => [], 'don' => [], 'donAt' => [], 'locks' => [], 'rampage' => [], 'rampageAlliance' => null, 'rampageRank' => [], 'train' => [], 'trainPub' => null, 'book' => [], 'bookVal' => [], 'weekMvp' => '', 'ann' => [], 'vsMode' => 'normal', 'vsMax' => 0, 'vsExcl' => [], 'vsLeague' => '', 'vsTier' => '', 'vsOpp' => '', 'vsOppServer' => '']; return $k; };
        foreach ($this->db->all('SELECT week, member_id, day, points FROM vs_scores WHERE points IS NOT NULL') as $r)
            $W[$w($r['week'])]['vs'][$r['member_id']]['d' . $r['day']] = (int)$r['points'];
        foreach ($this->db->all('SELECT week, member_id, amount, measured_on FROM donations') as $r) {
            $W[$w($r['week'])]['don'][$r['member_id']] = (int)$r['amount'];
            if (!empty($r['measured_on'])) $W[$w($r['week'])]['donAt'][$r['member_id']] = $r['measured_on'];
        }
        // Rampage Boss : rampage[membre][boss 1..3][attaque 1..3] = dégâts
        foreach ($this->db->all('SELECT week, member_id, boss, attempt, damage FROM rampage_scores') as $r)
            $W[$w($r['week'])]['rampage'][$r['member_id']][(string)$r['boss']][(string)$r['attempt']] = (int)$r['damage'];
        foreach ($this->db->all('SELECT l.week, l.slot, l.locked_at, u.login FROM results_lock l LEFT JOIN users u ON u.id = l.locked_by') as $r)
            $W[$w($r['week'])]['locks'][$r['slot']] = ['at' => strtotime($r['locked_at']) * 1000, 'by' => (string)($r['login'] ?? '')];
        foreach ($this->db->all('SELECT week, total FROM rampage_alliance') as $r) $W[$w($r['week'])]['rampageAlliance'] = (int)$r['total'];
        foreach ($this->db->all('SELECT week, member_id, server_rank FROM rampage_player_rank') as $r) $W[$w($r['week'])]['rampageRank'][(string)$r['member_id']] = (int)$r['server_rank'];
        foreach ($this->db->all('SELECT * FROM trains') as $r)
            $W[$w($r['week'])]['train']['d' . $r['day']] = ['conductor' => (string)$r['conductor_id'], 'vip' => (string)$r['vip_id'], 'note' => (string)$r['note']];
        foreach ($this->db->all('SELECT * FROM book ORDER BY position') as $r) {
            $arr = &$W[$w($r['week'])]['book']['d' . $r['day']][$r['category']];
            $arr = $arr ?? ['', '', ''];
            $arr[(int)$r['position'] - 1] = $r['member_id'];
            unset($arr);
            if ($r['score'] !== null && $r['score'] !== '') $W[$w($r['week'])]['bookVal']['d' . $r['day']][$r['category']][(int)$r['position'] - 1] = (int)$r['score'];
        }
        foreach ($this->db->all('SELECT m.*, u.login AS pub_login FROM week_meta m LEFT JOIN users u ON u.id = m.trains_pub_by') as $r) {
            $k = $w($r['week']);
            $W[$k]['weekMvp'] = (string)$r['mvp_member_id'];
            // objectifs VS : mode choisi pour cette semaine (normal par défaut) et limite haute du mode économie
            $W[$k]['vsMode'] = (string)($r['vs_mode'] ?? '') !== '' ? (string)$r['vs_mode'] : 'normal';   // identifiant d'un mode des Règles
            $W[$k]['vsMax'] = (int)($r['vs_max'] ?? 0);
            // VS de la semaine : type de ligue et adversaire
            $W[$k]['vsLeague'] = (string)($r['vs_league'] ?? '');
            $W[$k]['vsOpp'] = (string)($r['vs_opp'] ?? '');
            $W[$k]['vsTier'] = (string)($r['vs_tier'] ?? '');
            $W[$k]['vsOppServer'] = (string)($r['vs_opp_server'] ?? '');
            // jours exclus du calcul des objectifs (ex. jour de test avant de passer en économie)
            $W[$k]['vsExcl'] = array_values(array_filter(explode(',', (string)($r['vs_excl'] ?? '')), fn($d) => preg_match('/^(d[1-5]|don)$/', $d)));   // « don » = dons exclus
            // planning des trains publié par un R4/R5 : visible par les membres
            if (!empty($r['trains_pub_at'])) $W[$k]['trainPub'] = ['at' => strtotime($r['trains_pub_at']) * 1000, 'by' => (string)($r['pub_login'] ?? '')];
        }
        foreach ($this->db->all('SELECT * FROM announcements ORDER BY id') as $r)
            $W[$w($r['week'])]['ann']['a' . $r['id']] = ['text' => $r['text'], 'imp' => (bool)$r['important'], 'day' => $r['day'] === null ? null : (int)$r['day'], 'at' => strtotime($r['created_at']) * 1000,
                'aud' => (string)($r['audience'] ?? 'all') ?: 'all', 'targets' => json_decode((string)($r['targets'] ?? ''), true) ?: []];
        return $W;
    }

    /** Événements Desert Storm avec inscriptions (déjà « effectives ») et affectations. */
    public function ds(): array
    {
        $E = [];
        foreach ($this->db->all('SELECT * FROM ds_events') as $r) {
            $E[$r['id']] = ['date' => $r['ev_date'], 'timeA' => $r['time_a'], 'timeB' => $r['time_b'], 'oppA' => $r['opp_a'], 'oppB' => $r['opp_b'],
                'result' => ['A' => $r['result_a'], 'B' => $r['result_b']],
                'outcome' => ['A' => (string)($r['outcome_a'] ?? ''), 'B' => (string)($r['outcome_b'] ?? '')], 'plan' => json_decode($r['plan'] ?: '{}', true) ?: new stdClass(),
                'signups' => [], 'assign' => []];
        }
        foreach ($this->db->all('SELECT * FROM ds_signups') as $r) if (isset($E[$r['event_id']]))
            $E[$r['event_id']]['signups'][$r['member_id']] = ['pref' => $r['pref'], 'role' => (string)($r['role_pref'] ?? ''), 'note' => $r['note'], 'self' => $r['source'] === 'self', 'status' => $r['status']];
        foreach ($this->db->all('SELECT * FROM ds_assign') as $r) if (isset($E[$r['event_id']]))
            $E[$r['event_id']]['assign'][$r['member_id']] = ['team' => $r['team'], 'role' => $r['role'], 'zone' => $r['zone'], 'absent' => !empty($r['absent']),
                'score' => isset($r['score']) && $r['score'] !== null ? (int)$r['score'] : null];
        // clôture du vote (heure du serveur, ISO 8601)
        $st = $this->settings(); $tz = new DateTimeZone(date_default_timezone_get());
        foreach ($E as &$e) $e['closeAt'] = Rules::dsVoteClose((string)$e['date'], (int)($st['dsCloseDay'] ?? 3), (string)($st['dsCloseTime'] ?? '20:00'), $tz)->format('c');
        unset($e);
        foreach ($E as &$e) { foreach (['signups', 'assign'] as $k) if (!$e[$k]) $e[$k] = new stdClass(); }
        return $E;
    }

    /** Données de calcul pour Rules (settings, members, weeks). */
    public function data(): array
    {
        return ['settings' => $this->settings(), 'members' => $this->members(), 'weeks' => $this->weeks()];
    }

    public function users(): array
    {
        $rows = $this->db->all('SELECT id, member_id, login, role, lang, created_at, last_login FROM users ORDER BY login');
        $pending = [];
        foreach ($this->db->all('SELECT member_id, user_id, role, expires_at FROM invites WHERE used_at IS NULL') as $i) {
            if (strtotime($i['expires_at']) > time()) $pending[$i['member_id'] ?? ('u' . $i['user_id'])] = ['role' => $i['role'], 'expires' => $i['expires_at']];
        }
        return ['users' => array_map(fn($u) => $u + ['id' => (int)$u['id']], $rows), 'invites' => $pending ?: new stdClass()];
    }

    /* ======================= écriture ======================= */

    /**
     * Journal d'audit (accès et modifications). Jamais de mot de passe ni de jeton ; valeurs longues tronquées
     * (ex. logo envoyé) ; l'adresse IP est ajoutée dans les détails (_ip).
     */
    public function audit(?int $uid, string $action, array $payload): void
    {
        unset($payload['password'], $payload['token'], $payload['csrf'], $payload['op']);
        array_walk_recursive($payload, function (&$v) { if (is_string($v) && mb_strlen($v) > 300) $v = mb_substr($v, 0, 120) . '… (' . mb_strlen($v) . ' car.)'; });
        if (!empty($_SERVER['REMOTE_ADDR'])) $payload['_ip'] = (string)$_SERVER['REMOTE_ADDR'];
        $this->db->run('INSERT INTO audit_log (user_id, action, payload, at) VALUES (?,?,?,?)',
            [$uid, mb_substr($action, 0, 40), json_encode($payload, JSON_UNESCAPED_UNICODE), now_iso()]);
    }

    /** Catégories du journal : accès, saisies, gestion, refus. */
    public const AUDIT_CATS = [
        'access' => ['login', 'login.fail', 'logout', 'invite.accept', 'export', 'impersonate.start', 'impersonate.stop', 'install'],
        'denied' => ['denied'],
        'entry'  => ['vs.', 'don.', 'book.', 'mvp.', 'train.set', 'train.generate', 'forecast.', 'ds.', 'rampage.', 'photo.'],
    ];

    /** Lecture du journal, du plus récent au plus ancien (pagination par id). */
    public function auditList(?int $before, int $limit, string $cat, string $q): array
    {
        $w = []; $p = [];
        if ($before) { $w[] = 'a.id < ?'; $p[] = $before; }
        // « vs. » = toutes les actions qui commencent par « vs. » ; sinon égalité stricte
        $match = function (array $acts) use (&$p): string {
            $parts = [];
            foreach ($acts as $x) {
                if (str_ends_with($x, '.')) { $parts[] = 'a.action LIKE ?'; $p[] = $x . '%'; }
                else { $parts[] = 'a.action = ?'; $p[] = $x; }
            }
            return '(' . implode(' OR ', $parts) . ')';
        };
        if ($cat === 'access' || $cat === 'denied' || $cat === 'entry') $w[] = $match(self::AUDIT_CATS[$cat]);
        if ($cat === 'admin') $w[] = 'NOT ' . $match(array_merge(...array_values(self::AUDIT_CATS)));
        if ($q !== '') { $w[] = '(a.payload LIKE ? OR a.action LIKE ? OR u.login LIKE ?)'; array_push($p, "%$q%", "%$q%", "%$q%"); }
        $rows = $this->db->all('SELECT a.id, a.user_id, a.action, a.payload, a.at, u.login, u.member_id FROM audit_log a LEFT JOIN users u ON u.id = a.user_id'
            . ($w ? ' WHERE ' . implode(' AND ', $w) : '') . ' ORDER BY a.id DESC LIMIT ' . ($limit + 1), $p);
        $more = count($rows) > $limit;
        $rows = array_slice($rows, 0, $limit);
        return ['rows' => array_map(fn($r) => ['id' => (int)$r['id'], 'at' => $r['at'], 'action' => $r['action'], 'login' => (string)($r['login'] ?? ''),
            'member' => (string)($r['member_id'] ?? ''), 'uid' => $r['user_id'] === null ? null : (int)$r['user_id'], 'p' => json_decode((string)$r['payload'], true) ?: new stdClass()], $rows),
            'more' => $more];
    }

    public function setSetting(string $k, $v): void
    {
        $this->db->upsert('settings', ['k' => $k, 'v' => json_encode($v, JSON_UNESCAPED_UNICODE)], ['k']);
    }

    public function memberExists(string $id): bool
    {
        return (bool)$this->db->value('SELECT 1 FROM members WHERE id = ?', [$id]);
    }

    public function setVs(string $wk, string $mid, int $day, ?int $pts): void
    {
        if ($pts === null) $this->db->run('DELETE FROM vs_scores WHERE week=? AND member_id=? AND day=?', [$wk, $mid, $day]);
        else $this->db->upsert('vs_scores', ['week' => $wk, 'member_id' => $mid, 'day' => $day, 'points' => $pts], ['week', 'member_id', 'day']);
    }

    /** Dons de la semaine (total cumulé dans le jeu) ; $on = date de la mesure (AAAA-MM-JJ), la dernière saisie fait foi. */
    public function setDon(string $wk, string $mid, int $amount, ?string $on = null): void
    {
        if ($amount <= 0) $this->db->run('DELETE FROM donations WHERE week=? AND member_id=?', [$wk, $mid]);
        else $this->db->upsert('donations', ['week' => $wk, 'member_id' => $mid, 'amount' => $amount, 'measured_on' => $on], ['week', 'member_id']);
    }

    public function setTrainField(string $wk, int $day, string $field, string $value): void
    {
        $col = ['conductor' => 'conductor_id', 'vip' => 'vip_id', 'note' => 'note'][$field];
        $cur = $this->db->one('SELECT * FROM trains WHERE week=? AND day=?', [$wk, $day]) ?? ['conductor_id' => null, 'vip_id' => null, 'note' => ''];
        $cur[$col] = $field === 'note' ? mb_substr($value, 0, 200) : ($value === '' ? null : $value);
        $this->db->upsert('trains', ['week' => $wk, 'day' => $day, 'conductor_id' => $cur['conductor_id'], 'vip_id' => $cur['vip_id'], 'note' => (string)$cur['note']], ['week', 'day']);
    }

    /** Écrit un planning complet (7 jours), en conservant les notes existantes. */
    public function writeTrainPlan(string $wk, array $cond, array $vip): void
    {
        for ($i = 0; $i < 7; $i++) {
            $note = (string)($this->db->value('SELECT note FROM trains WHERE week=? AND day=?', [$wk, $i]) ?? '');
            $this->db->upsert('trains', ['week' => $wk, 'day' => $i, 'conductor_id' => $cond[$i] ?? null, 'vip_id' => $vip[$i] ?? null, 'note' => $note], ['week', 'day']);
        }
    }

    public function hasTrainPlan(string $wk): bool
    {
        return (bool)$this->db->value("SELECT 1 FROM trains WHERE week=? AND (COALESCE(conductor_id,'')<>'' OR COALESCE(vip_id,'')<>'')", [$wk]);
    }

    public function setBook(string $wk, int $day, string $cat, int $pos, string $mid): void
    {
        if ($mid === '') { $this->db->run('DELETE FROM book WHERE week=? AND day=? AND category=? AND position=?', [$wk, $day, $cat, $pos]); return; }
        $dup = $this->db->value('SELECT 1 FROM book WHERE week=? AND day=? AND category=? AND member_id=? AND position<>?', [$wk, $day, $cat, $mid, $pos]);
        if ($dup) throw new ApiError('book_dup', 409);
        $this->db->upsert('book', ['week' => $wk, 'day' => $day, 'category' => $cat, 'position' => $pos, 'member_id' => $mid], ['week', 'day', 'category', 'position']);
    }

    /** Résultat obtenu à une place du livre (la place doit avoir un joueur). */
    public function setBookValue(string $wk, int $day, string $cat, int $pos, ?int $v): void
    {
        if (!$this->db->value('SELECT 1 FROM book WHERE week=? AND day=? AND category=? AND position=?', [$wk, $day, $cat, $pos])) throw new ApiError('err_book_noname', 409);
        $this->db->run('UPDATE book SET score=? WHERE week=? AND day=? AND category=? AND position=?', [$v, $wk, $day, $cat, $pos]);
    }

    /** Publie (ou retire) le planning des trains de la semaine. Renvoie l'état précédent. */
    public function setTrainPublished(string $wk, bool $on, ?int $uid): bool
    {
        $was = (bool)$this->db->value('SELECT trains_pub_at FROM week_meta WHERE week = ?', [$wk]);
        $this->db->upsert('week_meta', ['week' => $wk, 'trains_pub_at' => $on ? now_iso() : null, 'trains_pub_by' => $on ? $uid : null], ['week']);
        return $was;
    }

    /** Un score Rampage Boss ; null = efface la case. */
    public function setRampage(string $wk, string $mid, int $boss, int $attempt, ?int $damage): void
    {
        if ($damage === null) $this->db->run('DELETE FROM rampage_scores WHERE week=? AND member_id=? AND boss=? AND attempt=?', [$wk, $mid, $boss, $attempt]);
        else $this->db->upsert('rampage_scores', ['week' => $wk, 'member_id' => $mid, 'boss' => $boss, 'attempt' => $attempt, 'damage' => $damage, 'updated_at' => now_iso()], ['week', 'member_id', 'boss', 'attempt']);
    }

    /** Rang d'un joueur au classement serveur « Total Damage Ranking » (null = effacé). */
    public function setRampageRank(string $wk, string $mid, ?int $rank): void
    {
        if ($rank === null) $this->db->run('DELETE FROM rampage_player_rank WHERE week=? AND member_id=?', [$wk, $mid]);
        else $this->db->upsert('rampage_player_rank', ['week' => $wk, 'member_id' => $mid, 'server_rank' => $rank, 'updated_at' => now_iso()], ['week', 'member_id']);
    }

    /** Total de l'alliance au Rampage Boss (relevé dans le jeu) ; null = efface. */
    public function setRampageAlliance(string $wk, ?int $total, ?int $uid): void
    {
        if ($total === null) $this->db->run('DELETE FROM rampage_alliance WHERE week=?', [$wk]);
        else $this->db->upsert('rampage_alliance', ['week' => $wk, 'total' => $total, 'updated_by' => $uid, 'updated_at' => now_iso()], ['week']);
    }

    /** Verrouillage des résultats : $slot = d1..d5 (jour VS) ou don. */
    public function isLocked(string $wk, string $slot): bool
    {
        return (bool)$this->db->value('SELECT 1 FROM results_lock WHERE week=? AND slot=?', [$wk, $slot]);
    }

    public function setLock(string $wk, string $slot, bool $on, ?int $uid): void
    {
        if ($on) $this->db->upsert('results_lock', ['week' => $wk, 'slot' => $slot, 'locked_by' => $uid, 'locked_at' => now_iso()], ['week', 'slot']);
        else $this->db->run('DELETE FROM results_lock WHERE week=? AND slot=?', [$wk, $slot]);
    }

    public function setMvp(string $wk, string $mid): void
    {
        $this->db->upsert('week_meta', ['week' => $wk, 'mvp_member_id' => $mid === '' ? null : $mid], ['week']);
    }

    /** VS de la semaine : type de ligue, tier, nom et serveur de l'adversaire. */
    public function setWeekVsInfo(string $wk, string $league, string $opp, string $tier = '', string $server = ''): void
    {
        $this->db->upsert('week_meta', ['week' => $wk, 'vs_league' => mb_substr($league, 0, 40), 'vs_opp' => mb_substr($opp, 0, 80),
            'vs_tier' => mb_substr($tier, 0, 20), 'vs_opp_server' => mb_substr($server, 0, 20)], ['week']);
    }

    /** Exclut (ou réintègre) un jour VS (d1…d5) du calcul des objectifs de la semaine. */
    public function setWeekVsExcl(string $wk, string $day, bool $on): void
    {
        $cur = array_filter(explode(',', (string)$this->db->value('SELECT vs_excl FROM week_meta WHERE week = ?', [$wk])));
        $cur = $on ? array_unique(array_merge($cur, [$day])) : array_diff($cur, [$day]);
        sort($cur);
        $this->db->upsert('week_meta', ['week' => $wk, 'vs_excl' => implode(',', $cur)], ['week']);
    }

    /** Objectifs VS de la semaine : mode (normal / eco) et limite haute par jour du mode économie. */
    public function setWeekVsMode(string $wk, string $mode, int $max): void
    {
        $this->db->upsert('week_meta', ['week' => $wk, 'vs_mode' => $mode === 'normal' ? '' : mb_substr($mode, 0, 8), 'vs_max' => max(0, $max)], ['week']);
    }

    /** $aud : all | rank | team | group | members ; $targets : rangs, « idEvénement:A », ids de groupe ou de membre. */
    public function addAnnouncement(string $wk, string $text, ?int $day, bool $imp, ?int $uid, string $aud = 'all', array $targets = []): void
    {
        $this->db->run('INSERT INTO announcements (week, day, text, important, created_by, created_at, audience, targets) VALUES (?,?,?,?,?,?,?,?)',
            [$wk, $day, mb_substr($text, 0, 400), $imp ? 1 : 0, $uid, now_iso(), $aud, $targets ? json_encode(array_values($targets)) : null]);
    }

    /* ---------- groupes ---------- */

    /** [id => ['name' => …, 'members' => [ids]]] */
    public function groups(): array
    {
        $G = [];
        foreach ($this->db->all('SELECT id, name FROM alliance_groups ORDER BY name') as $r) $G['g' . $r['id']] = ['name' => $r['name'], 'members' => []];
        foreach ($this->db->all('SELECT group_id, member_id FROM alliance_group_members') as $r)
            if (isset($G['g' . $r['group_id']])) $G['g' . $r['group_id']]['members'][] = $r['member_id'];
        return $G;
    }

    public function groupCreate(string $name): string
    {
        $this->db->run('INSERT INTO alliance_groups (name) VALUES (?)', [$name]);
        return 'g' . $this->db->pdo->lastInsertId();
    }

    public function groupRename(int $id, string $name): void { $this->db->run('UPDATE alliance_groups SET name=? WHERE id=?', [$name, $id]); }

    public function groupDelete(int $id): void
    {
        $this->db->run('DELETE FROM alliance_group_members WHERE group_id=?', [$id]);
        $this->db->run('DELETE FROM alliance_groups WHERE id=?', [$id]);
    }

    public function groupSetMember(int $id, string $mid, bool $in): void
    {
        if ($in) $this->db->upsert('alliance_group_members', ['group_id' => $id, 'member_id' => $mid], ['group_id', 'member_id']);
        else $this->db->run('DELETE FROM alliance_group_members WHERE group_id=? AND member_id=?', [$id, $mid]);
    }

    /* ---------- notes internes ---------- */

    /** [member_id => [['id','text','by','at'], …]] du plus récent au plus ancien */
    public function memberNotes(): array
    {
        $N = [];
        foreach ($this->db->all('SELECT n.id, n.member_id, n.text, n.author_id, n.created_at, u.login FROM member_notes n LEFT JOIN users u ON u.id = n.author_id ORDER BY n.id DESC') as $r)
            $N[$r['member_id']][] = ['id' => (int)$r['id'], 'text' => $r['text'], 'by' => (string)($r['login'] ?? ''), 'byId' => (int)$r['author_id'], 'at' => strtotime($r['created_at']) * 1000];
        return $N;
    }

    public function addNote(string $mid, string $text, int $uid): void
    {
        $this->db->run('INSERT INTO member_notes (member_id, text, author_id, created_at) VALUES (?,?,?,?)', [$mid, $text, $uid, now_iso()]);
    }

    public function updateMember(string $id, string $field, $v): void
    {
        $col = ['name' => 'name', 'rank' => 'rank_code', 'power' => 'power', 'hq' => 'hq', 'active' => 'active', 'note' => 'note'][$field];
        $this->db->run("UPDATE members SET $col = ? WHERE id = ?", [$v, $id]);
    }

    public function addMember(string $name, string $rank, int $power, int $hq = 0): string
    {
        do { $id = 'm' . substr(bin2hex(random_bytes(6)), 0, 7); } while ($this->memberExists($id));
        $this->db->run('INSERT INTO members (id, name, rank_code, power, hq, active, note) VALUES (?,?,?,?,?,1,?)', [$id, $name, $rank, $power, $hq, '']);
        return $id;
    }

    /** Supprime un membre et toutes ses données (comptes compris). */
    public function deleteMember(string $id): void
    {
        foreach (['vs_scores', 'donations', 'book', 'ds_signups', 'ds_assign', 'alliance_group_members', 'member_notes', 'rampage_scores', 'rampage_player_rank', 'photo_rows'] as $t) $this->db->run("DELETE FROM $t WHERE member_id = ?", [$id]);
        $this->db->run('UPDATE trains SET conductor_id = NULL WHERE conductor_id = ?', [$id]);
        $this->db->run('UPDATE trains SET vip_id = NULL WHERE vip_id = ?', [$id]);
        $this->db->run('UPDATE week_meta SET mvp_member_id = NULL WHERE mvp_member_id = ?', [$id]);
        $this->db->run('DELETE FROM invites WHERE member_id = ?', [$id]);
        $this->db->run("DELETE FROM users WHERE member_id = ? AND role <> 'owner'", [$id]);
        $this->db->run('UPDATE users SET member_id = NULL WHERE member_id = ?', [$id]);
        $this->db->run('DELETE FROM members WHERE id = ?', [$id]);
    }

    /* ---------- Desert Storm ---------- */

    public function dsEvent(string $id): ?array { return $this->ds()[$id] ?? null; }

    public function dsCreate(string $date): string
    {
        $id = $date; $k = 2;
        while ($this->db->value('SELECT 1 FROM ds_events WHERE id=?', [$id])) $id = $date . '-' . ($k++);
        $last = $this->db->one('SELECT time_a, time_b FROM ds_events ORDER BY ev_date DESC LIMIT 1') ?? ['time_a' => '', 'time_b' => ''];
        $this->db->run('INSERT INTO ds_events (id, ev_date, time_a, time_b, plan) VALUES (?,?,?,?,?)', [$id, $date, $last['time_a'], $last['time_b'], '{}']);
        return $id;
    }

    public function dsDelete(string $id): void
    {
        foreach (['ds_signups', 'ds_assign'] as $t) $this->db->run("DELETE FROM $t WHERE event_id=?", [$id]);
        $this->db->run('DELETE FROM ds_events WHERE id=?', [$id]);
    }

    public function dsField(string $id, string $f, string $v): void
    {
        $col = ['timeA' => 'time_a', 'timeB' => 'time_b', 'oppA' => 'opp_a', 'oppB' => 'opp_b', 'resultA' => 'result_a', 'resultB' => 'result_b', 'outcomeA' => 'outcome_a', 'outcomeB' => 'outcome_b'][$f];
        $this->db->run("UPDATE ds_events SET $col = ? WHERE id = ?", [mb_substr($v, 0, 200), $id]);
    }

    public function dsPlan(string $id, string $team, int $i, string $text): void
    {
        $plan = json_decode((string)$this->db->value('SELECT plan FROM ds_events WHERE id=?', [$id]) ?: '{}', true) ?: [];
        $plan[$team]['p' . $i] = mb_substr($text, 0, 2000);
        $this->db->run('UPDATE ds_events SET plan=? WHERE id=?', [json_encode($plan, JSON_UNESCAPED_UNICODE), $id]);
    }

    /** Inscription. Officer : validée d'office. Membre : en attente si nouveau choix. pref '' = supprimer. */
    /** $role : rôle souhaité ('main' titulaire, 'sub' remplaçant, '' sans préférence) ; null = inchangé. */
    public function dsSignup(string $ev, string $mid, string $pref, ?string $note, string $source, ?string $role = null): void
    {
        $cur = $this->db->one('SELECT * FROM ds_signups WHERE event_id=? AND member_id=?', [$ev, $mid]);
        if ($pref === '') {
            $this->db->run('DELETE FROM ds_signups WHERE event_id=? AND member_id=?', [$ev, $mid]);
            $this->dsUnassign($ev, $mid);
            return;
        }
        $note = $note === null ? (string)($cur['note'] ?? '') : mb_substr($note, 0, 200);
        $role = $pref === 'X' ? '' : ($role ?? (string)($cur['role_pref'] ?? ''));
        if ($source === 'officer') $status = 'ok';
        // changer d'équipe ou de rôle renvoie la demande en validation
        else $status = ($cur && $cur['source'] === 'self' && $cur['pref'] === $pref && (string)$cur['role_pref'] === $role) ? $cur['status'] : 'pending';
        $this->db->upsert('ds_signups', ['event_id' => $ev, 'member_id' => $mid, 'pref' => $pref, 'note' => $note, 'source' => $source, 'status' => $status, 'role_pref' => $role], ['event_id', 'member_id']);
        if ($pref === 'X' || $status !== 'ok') $this->dsUnassign($ev, $mid);
    }

    public function dsNote(string $ev, string $mid, string $note): void
    {
        $this->db->run('UPDATE ds_signups SET note=? WHERE event_id=? AND member_id=?', [mb_substr($note, 0, 200), $ev, $mid]);
    }

    public function dsReview(string $ev, array $mids, string $st): int
    {
        $n = 0;
        foreach ($mids as $mid) {
            $n += $this->db->run("UPDATE ds_signups SET status=? WHERE event_id=? AND member_id=? AND source='self'", [$st, $ev, $mid])->rowCount();
            if ($st === 'no') $this->dsUnassign($ev, $mid);
        }
        return $n;
    }

    public function dsUnassign(string $ev, string $mid): void
    {
        $this->db->run('DELETE FROM ds_assign WHERE event_id=? AND member_id=?', [$ev, $mid]);
    }

    public function dsPut(string $ev, string $mid, string $team): void
    {
        if ($team === '') { $this->dsUnassign($ev, $mid); return; }
        $cur = $this->db->one('SELECT * FROM ds_assign WHERE event_id=? AND member_id=?', [$ev, $mid]);
        $this->db->upsert('ds_assign', ['event_id' => $ev, 'member_id' => $mid, 'team' => $team, 'role' => $cur['role'] ?? 'main',
            'zone' => ($cur && $cur['team'] === $team) ? $cur['zone'] : ''], ['event_id', 'member_id']);
    }

    public function dsToggleRole(string $ev, string $mid): void
    {
        $this->db->run("UPDATE ds_assign SET role = CASE WHEN role='sub' THEN 'main' ELSE 'sub' END WHERE event_id=? AND member_id=?", [$ev, $mid]);
    }

    public function dsZone(string $ev, string $mid, string $zone): void
    {
        $this->db->run('UPDATE ds_assign SET zone=? WHERE event_id=? AND member_id=?', [mb_substr($zone, 0, 80), $ev, $mid]);
    }

    /** Joueur affecté mais pas venu à l'événement. */
    public function dsAbsent(string $ev, string $mid, bool $absent): void
    {
        $this->db->run('UPDATE ds_assign SET absent=? WHERE event_id=? AND member_id=?', [$absent ? 1 : 0, $ev, $mid]);
    }

    /** Score individuel d'un joueur affecté (null = effacé). Faux si le joueur n'est pas affecté à l'événement. */
    public function dsScore(string $ev, string $mid, ?int $score): bool
    {
        if (!$this->db->value('SELECT 1 FROM ds_assign WHERE event_id=? AND member_id=?', [$ev, $mid])) return false;
        $this->db->run('UPDATE ds_assign SET score=? WHERE event_id=? AND member_id=?', [$score, $ev, $mid]);
        return true;
    }

    public function dsReplaceAssign(string $ev, array $assign): void
    {
        $this->db->run('DELETE FROM ds_assign WHERE event_id=?', [$ev]);
        foreach ($assign as $mid => $a)
            $this->db->run('INSERT INTO ds_assign (event_id, member_id, team, role, zone) VALUES (?,?,?,?,?)', [$ev, $mid, $a['team'], $a['role'], $a['zone'] ?? '']);
    }

    /* ======================= photos de l'alliance ======================= */

    /** Liste des photos (plus récente d'abord) : date, auteur, lignes, membres reconnus, puissance totale. */
    public function photos(int $limit = 400): array
    {
        // répartition des niveaux de QG par photo : [photo_id => [niveau => nombre]] (0 = QG non indiqué)
        $hq = [];
        foreach ($this->db->all('SELECT photo_id, hq, COUNT(*) AS c FROM photo_rows GROUP BY photo_id, hq') as $r)
            $hq[(int)$r['photo_id']][(int)$r['hq']] = (int)$r['c'];
        return array_map(fn($r) => ['id' => (int)$r['id'], 'at' => $r['taken_at'], 'by' => (string)($r['login'] ?? ''), 'n' => (int)$r['n'],
            'matched' => (int)$r['matched'], 'total' => (int)$r['total'], 'hq' => ($hq[(int)$r['id']] ?? []) ?: new stdClass()],
            $this->db->all('SELECT p.id, p.taken_at, u.login, COUNT(r.line) AS n, SUM(CASE WHEN r.member_id IS NULL THEN 0 ELSE 1 END) AS matched, COALESCE(SUM(r.power),0) AS total
                FROM photos p LEFT JOIN photo_rows r ON r.photo_id = p.id LEFT JOIN users u ON u.id = p.created_by
                GROUP BY p.id, p.taken_at, u.login ORDER BY p.taken_at DESC, p.id DESC LIMIT ' . max(1, $limit)));
    }

    /** Tableau de bord : lignes de la dernière photo et de la précédente (pour les progressions). */
    public function photoCompare(): array
    {
        $ids = array_map(fn($r) => (int)$r['id'], $this->db->all('SELECT id FROM photos ORDER BY taken_at DESC, id DESC LIMIT 2'));
        return ['cur' => isset($ids[0]) ? $this->photoRows($ids[0]) : [], 'prev' => isset($ids[1]) ? $this->photoRows($ids[1]) : []];
    }

    /** Lignes d'une photo. */
    public function photoRows(int $id): array
    {
        return array_map(fn($r) => ['mid' => $r['member_id'], 'name' => $r['name'], 'rank' => $r['rank_code'], 'power' => (int)$r['power'], 'hq' => (int)$r['hq']],
            $this->db->all('SELECT member_id, name, rank_code, power, hq FROM photo_rows WHERE photo_id = ? ORDER BY power DESC, line', [$id]));
    }

    /**
     * Enregistre une photo. Si c'est la plus récente, la fiche des membres reconnus prend sa puissance et son rang
     * (le rang d'un ancien membre « EX » n'est pas modifié). Renvoie [id, latest, updated].
     */
    public function photoAdd(string $takenAt, array $rows, int $by): array
    {
        $this->db->run('INSERT INTO photos (taken_at, created_at, created_by) VALUES (?,?,?)', [$takenAt, now_iso(), $by]);
        $id = (int)$this->db->pdo->lastInsertId();
        foreach (array_values($rows) as $i => $r)
            $this->db->run('INSERT INTO photo_rows (photo_id, line, member_id, name, rank_code, power, hq) VALUES (?,?,?,?,?,?,?)', [$id, $i + 1, $r['mid'], $r['name'], $r['rank'], $r['power'], (int)($r['hq'] ?? 0)]);
        $latest = $this->photoLatestId() === $id;
        return ['id' => $id, 'latest' => $latest, 'updated' => $latest ? $this->photoToMembers($rows) : 0];
    }

    /** Photo la plus récente (date de prise, puis ordre d'enregistrement), 0 s'il n'y en a pas. */
    private function photoLatestId(): int
    {
        return (int)$this->db->value('SELECT id FROM photos ORDER BY taken_at DESC, id DESC LIMIT 1');
    }

    /**
     * Reporte une photo sur les fiches des membres reconnus : puissance, rang (sauf EX), QG s'il est indiqué
     * (une photo sans QG n'efface pas celui de la fiche). Renvoie le nombre de fiches mises à jour.
     */
    private function photoToMembers(array $rows): int
    {
        $n = 0;
        foreach ($rows as $r) if (($r['mid'] ?? null) !== null) {
            $hq = (int)($r['hq'] ?? 0);
            $this->db->run("UPDATE members SET power = ?, rank_code = CASE WHEN rank_code = 'EX' THEN rank_code ELSE ? END" . ($hq > 0 ? ', hq = ?' : '') . ' WHERE id = ?',
                $hq > 0 ? [$r['power'], $r['rank'], $hq, $r['mid']] : [$r['power'], $r['rank'], $r['mid']]);
            $n++;
        }
        return $n;
    }

    /**
     * Modifie une photo existante : date et contenu (toutes les lignes sont remplacées).
     * Si la photo est (ou était) la plus récente, les fiches reprennent la photo désormais la plus récente.
     * Renvoie [latest, updated] ou null si la photo n'existe pas.
     */
    public function photoUpdate(int $id, string $takenAt, array $rows): ?array
    {
        // appelé depuis l'API, déjà dans une transaction (Api::op) : tout ou rien
        if (!$this->db->value('SELECT 1 FROM photos WHERE id = ?', [$id])) return null;
        $wasLatest = $this->photoLatestId() === $id;
        $this->db->run('UPDATE photos SET taken_at = ? WHERE id = ?', [$takenAt, $id]);
        $this->db->run('DELETE FROM photo_rows WHERE photo_id = ?', [$id]);
        foreach (array_values($rows) as $i => $r)
            $this->db->run('INSERT INTO photo_rows (photo_id, line, member_id, name, rank_code, power, hq) VALUES (?,?,?,?,?,?,?)', [$id, $i + 1, $r['mid'], $r['name'], $r['rank'], $r['power'], (int)($r['hq'] ?? 0)]);
        $latestId = $this->photoLatestId();
        $updated = ($wasLatest || $latestId === $id) ? $this->photoToMembers($this->photoRows($latestId)) : 0;
        return ['latest' => $latestId === $id, 'updated' => $updated];
    }

    public function photoDelete(int $id): void
    {
        $this->db->run('DELETE FROM photo_rows WHERE photo_id = ?', [$id]);
        $this->db->run('DELETE FROM photos WHERE id = ?', [$id]);
    }

    /** Dernière photo où figure un membre (et la précédente, pour l'évolution) : [{at, rank, power}, …]. */
    public function memberPhotos(string $mid, int $n = 2): array
    {
        // + sa place dans la photo (par puissance) : dans toute l'alliance (pos / n) et parmi le même niveau de QG (hqPos / hqN).
        // Seuls ces nombres sont envoyés : jamais les données des autres membres.
        return array_map(fn($r) => ['at' => $r['taken_at'], 'rank' => $r['rank_code'], 'power' => (int)$r['power'], 'hq' => (int)$r['hq'],
                'pos' => (int)$r['pos'], 'n' => (int)$r['n'], 'hqPos' => (int)$r['hq'] > 0 ? (int)$r['hq_pos'] : 0, 'hqN' => (int)$r['hq'] > 0 ? (int)$r['hq_n'] : 0],
            $this->db->all('SELECT p.taken_at, r.rank_code, r.power, r.hq,
                    (SELECT COUNT(*) FROM photo_rows o WHERE o.photo_id = r.photo_id AND o.power > r.power) + 1 AS pos,
                    (SELECT COUNT(*) FROM photo_rows o WHERE o.photo_id = r.photo_id) AS n,
                    (SELECT COUNT(*) FROM photo_rows o WHERE o.photo_id = r.photo_id AND o.hq = r.hq AND o.power > r.power) + 1 AS hq_pos,
                    (SELECT COUNT(*) FROM photo_rows o WHERE o.photo_id = r.photo_id AND o.hq = r.hq) AS hq_n
                FROM photo_rows r JOIN photos p ON p.id = r.photo_id WHERE r.member_id = ? ORDER BY p.taken_at DESC, p.id DESC LIMIT ' . max(1, $n), [$mid]));
    }

    /* ======================= seed / export ======================= */

    /** Import idempotent d'un export JSON au format du prototype (lastwar-alliance-hq/v1). */
    public function importSeed(array $d): array
    {
        return $this->db->tx(function () use ($d) {
            $n = ['settings' => 0, 'members' => 0, 'weeks' => 0, 'vs' => 0, 'ds' => 0];
            foreach (($d['settings'] ?? []) as $k => $v) { if ($k === 'eligPct') continue; $this->setSetting($k, $v); $n['settings']++; }
            foreach (($d['members'] ?? []) as $id => $m) {
                $rank = in_array($m['rank'] ?? 'R1', Rules::RANKS, true) ? $m['rank'] : 'R1';
                $this->db->upsert('members', ['id' => (string)$id, 'name' => (string)$m['name'], 'rank_code' => $rank, 'power' => (int)($m['power'] ?? 0), 'hq' => (int)($m['hq'] ?? 0),
                    'active' => ($m['active'] ?? true) ? 1 : 0, 'note' => (string)($m['note'] ?? '')], ['id']);
                $n['members']++;
            }
            // première semaine affichée : la plus ancienne du seed, si elle n'est pas déjà réglée
            $wks = array_values(array_filter(array_map('strval', array_keys($d['weeks'] ?? [])), [Rules::class, 'isValidWeek']));
            if ($wks && empty($this->settings()['startWeek'])) { sort($wks); $this->setSetting('startWeek', $wks[0]); }
            foreach (($d['weeks'] ?? []) as $wk => $w) {
                if (!Rules::isValidWeek((string)$wk)) continue;
                $n['weeks']++;
                foreach (($w['vs'] ?? []) as $mid => $row) foreach ((array)$row as $dk => $v) {
                    $day = (int)substr((string)$dk, 1);
                    if ($day < 1 || $day > Rules::VS_DAYS) continue;
                    $this->setVs($wk, (string)$mid, $day, ($v === null || $v === '') ? null : (int)$v); $n['vs']++;
                }
                foreach (($w['don'] ?? []) as $mid => $v) {
                    $at = (string)($w['donAt'][$mid] ?? '');
                    $this->setDon($wk, (string)$mid, (int)$v, preg_match('/^\d{4}-\d{2}-\d{2}$/', $at) ? $at : null);
                }
                // trains : d0 = dimanche … d6 = samedi (dans le seed W47, d1 = lundi)
                foreach (($w['train'] ?? []) as $dk => $t) {
                    $day = (int)substr((string)$dk, 1);
                    if ($day < 0 || $day > 6) continue;
                    $this->db->upsert('trains', ['week' => $wk, 'day' => $day, 'conductor_id' => ($t['conductor'] ?? '') ?: null, 'vip_id' => ($t['vip'] ?? '') ?: null, 'note' => (string)($t['note'] ?? '')], ['week', 'day']);
                }
                foreach (($w['book'] ?? []) as $dk => $cats) foreach ((array)$cats as $cat => $arr) {
                    if (!in_array($cat, self::BOOK_CATS, true)) continue;
                    foreach (array_slice((array)$arr, 0, 3) as $i => $mid) if ($mid) {
                        $sc = $w['bookVal'][$dk][$cat][$i] ?? null;
                        $this->db->upsert('book', ['week' => $wk, 'day' => (int)substr((string)$dk, 1), 'category' => $cat, 'position' => $i + 1, 'member_id' => (string)$mid, 'score' => is_numeric($sc) ? (int)$sc : null], ['week', 'day', 'category', 'position']);
                    }
                }
                if (!empty($w['weekMvp'])) $this->setMvp($wk, (string)$w['weekMvp']);
                if (preg_match('/^[a-z0-9]{1,8}$/', (string)($w['vsMode'] ?? '')) && $w['vsMode'] !== 'normal') $this->setWeekVsMode($wk, (string)$w['vsMode'], (int)($w['vsMax'] ?? 0));
                if (($w['vsLeague'] ?? '') . ($w['vsOpp'] ?? '') . ($w['vsTier'] ?? '') . ($w['vsOppServer'] ?? '') !== '')
                    $this->setWeekVsInfo($wk, (string)($w['vsLeague'] ?? ''), (string)($w['vsOpp'] ?? ''), (string)($w['vsTier'] ?? ''), (string)($w['vsOppServer'] ?? ''));
                foreach ((array)($w['vsExcl'] ?? []) as $d) if (preg_match('/^(d[1-5]|don)$/', (string)$d)) $this->setWeekVsExcl($wk, (string)$d, true);
                if (isset($w['rampageAlliance']) && is_numeric($w['rampageAlliance'])) $this->setRampageAlliance($wk, (int)$w['rampageAlliance'], null);
                foreach (($w['rampage'] ?? []) as $mid => $bosses) foreach ((array)$bosses as $b => $atts) foreach ((array)$atts as $a => $v)
                    if ((int)$b >= 1 && (int)$b <= 3 && (int)$a >= 1 && (int)$a <= 3 && is_numeric($v)) $this->setRampage($wk, (string)$mid, (int)$b, (int)$a, (int)$v);
                // le prototype n'avait pas de publication : un planning importé est considéré comme publié
                if (!empty($w['train']) && !$this->db->value('SELECT trains_pub_at FROM week_meta WHERE week = ?', [$wk]))
                    $this->setTrainPublished($wk, true, null);
                foreach (($w['ann'] ?? []) as $a) {
                    if (empty($a['text'])) continue;
                    $exists = $this->db->value('SELECT 1 FROM announcements WHERE week=? AND text=?', [$wk, $a['text']]);
                    if (!$exists) $this->addAnnouncement($wk, (string)$a['text'], isset($a['day']) && $a['day'] !== '' ? (int)$a['day'] : null, !empty($a['imp']), null);
                }
            }
            foreach (($d['desertStorm'] ?? []) as $id => $e) {
                $this->db->upsert('ds_events', ['id' => (string)$id, 'ev_date' => (string)($e['date'] ?? $id), 'time_a' => (string)($e['timeA'] ?? ''), 'time_b' => (string)($e['timeB'] ?? ''),
                    'opp_a' => (string)($e['oppA'] ?? ''), 'opp_b' => (string)($e['oppB'] ?? ''), 'result_a' => (string)($e['result']['A'] ?? ''), 'result_b' => (string)($e['result']['B'] ?? ''),
                    'outcome_a' => in_array($e['outcome']['A'] ?? '', ['W', 'L'], true) ? $e['outcome']['A'] : '', 'outcome_b' => in_array($e['outcome']['B'] ?? '', ['W', 'L'], true) ? $e['outcome']['B'] : '',
                    'plan' => json_encode($e['plan'] ?: new stdClass(), JSON_UNESCAPED_UNICODE)], ['id']);
                foreach (($e['signups'] ?? []) as $mid => $s) if (!empty($s['pref']) && in_array($s['pref'], self::PREFS, true))
                    $this->db->upsert('ds_signups', ['event_id' => (string)$id, 'member_id' => (string)$mid, 'pref' => $s['pref'], 'note' => (string)($s['note'] ?? ''), 'source' => 'officer', 'status' => 'ok', 'role_pref' => in_array($s['role'] ?? '', ['main', 'sub'], true) ? $s['role'] : ''], ['event_id', 'member_id']);
                foreach (($e['assign'] ?? []) as $mid => $a) if (!empty($a['team']))
                    $this->db->upsert('ds_assign', ['event_id' => (string)$id, 'member_id' => (string)$mid, 'team' => $a['team'], 'role' => ($a['role'] ?? 'main') === 'sub' ? 'sub' : 'main', 'zone' => (string)($a['zone'] ?? ''), 'absent' => empty($a['absent']) ? 0 : 1,
                        'score' => isset($a['score']) && is_numeric($a['score']) ? max(0, (int)$a['score']) : null], ['event_id', 'member_id']);
                $n['ds']++;
            }
            // photos (sauvegarde complète) : ajoutées si cette date n'existe pas déjà
            foreach (($d['photos'] ?? []) as $ph) {
                $at = (string)($ph['at'] ?? '');
                if (!preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $at) || $this->db->value('SELECT 1 FROM photos WHERE taken_at = ?', [$at])) continue;
                $this->db->run('INSERT INTO photos (taken_at, created_at, created_by) VALUES (?,?,NULL)', [$at, now_iso()]);
                $pid = (int)$this->db->pdo->lastInsertId();
                foreach (array_values((array)($ph['rows'] ?? [])) as $i => $r)
                    $this->db->run('INSERT INTO photo_rows (photo_id, line, member_id, name, rank_code, power, hq) VALUES (?,?,?,?,?,?,?)',
                        [$pid, $i + 1, isset($r['mid']) && $this->memberExists((string)$r['mid']) ? (string)$r['mid'] : null, mb_substr((string)($r['name'] ?? ''), 0, 100), (string)($r['rank'] ?? ''), (int)($r['power'] ?? 0), (int)($r['hq'] ?? 0)]);
                $n['photos'] = ($n['photos'] ?? 0) + 1;
            }
            return $n;
        });
    }

    /** Export au format du seed (sauvegarde). */
    public function export(?string $onlyWeek = null): array
    {
        $weeks = $this->weeks();
        if ($onlyWeek) $weeks = array_intersect_key($weeks, [$onlyWeek => 1]);
        $ds = [];
        foreach ($this->ds() as $id => $e) {
            $sig = [];
            foreach ((array)$e['signups'] as $mid => $s) $sig[$mid] = ['pref' => $s['pref'], 'role' => $s['role'], 'note' => $s['note']];
            $ds[$id] = ['date' => $e['date'], 'timeA' => $e['timeA'], 'timeB' => $e['timeB'], 'oppA' => $e['oppA'], 'oppB' => $e['oppB'],
                'signups' => $sig ?: new stdClass(), 'assign' => $e['assign'], 'plan' => $e['plan'], 'result' => $e['result'], 'outcome' => $e['outcome']];
        }
        return ['schema' => 'lastwar-alliance-hq/v1', 'exportedAt' => now_iso(), 'settings' => $this->settings(),
            'members' => $this->members() ?: new stdClass(), 'weeks' => $weeks ?: new stdClass(), 'desertStorm' => $ds ?: new stdClass()]
            + ($onlyWeek ? [] : ['photos' => array_map(fn($p) => ['at' => $p['at'], 'rows' => $this->photoRows($p['id'])], array_reverse($this->photos(100000)))]);
    }
}

final class ApiError extends RuntimeException
{
    public function __construct(public string $key, public int $status = 400, public array $extra = [])
    {
        parent::__construct($key, $status);
    }
}
