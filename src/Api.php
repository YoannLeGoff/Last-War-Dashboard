<?php
declare(strict_types=1);

/**
 * Opérations d'écriture. Chaque opération vérifie elle-même les droits (jamais confiance au front).
 * Les lectures passent par state().
 */
final class Api
{
    /** Langues de l'interface (doit correspondre à LANGS côté front). */
    public const LANGS = ['fr', 'en', 'ar', 'id', 'de', 'pt'];
    private const OFFICER = 'officer';
    private const MEMBER = 'member';

    /** op => rôle minimal requis */
    private const OPS = [
        'me.lang' => self::MEMBER, 'me.prefs' => self::MEMBER, 'ds.self' => self::MEMBER, 'rampage.set' => self::MEMBER, 'rampage.rank' => self::MEMBER,
        'vs.set' => self::OFFICER, 'vs.import' => self::OFFICER, 'don.set' => self::OFFICER,
        'train.set' => self::OFFICER, 'train.generate' => self::OFFICER, 'train.publish' => self::OFFICER, 'forecast.validate' => self::OFFICER,
        'book.set' => self::OFFICER, 'mvp.set' => self::OFFICER, 'week.vsMode' => self::OFFICER, 'week.vsExcl' => self::OFFICER, 'week.vsInfo' => self::OFFICER, 'settings.vsModes' => self::OFFICER,
        'ann.add' => self::OFFICER, 'ann.toggle' => self::OFFICER, 'ann.delete' => self::OFFICER,
        'group.create' => self::OFFICER, 'group.rename' => self::OFFICER, 'group.delete' => self::OFFICER, 'group.member' => self::OFFICER,
        'note.add' => self::OFFICER, 'note.delete' => self::OFFICER, 'identity.logo' => self::OFFICER,
        'rampage.alliance' => self::OFFICER,  'results.lock' => self::OFFICER, 'impersonate.start' => self::OFFICER, 'impersonate.stop' => self::MEMBER,
        'member.update' => self::OFFICER, 'member.bulkAdd' => self::OFFICER, 'member.delete' => self::OFFICER,
        'settings.set' => self::OFFICER, 'settings.lists' => self::OFFICER,
        'ds.create' => self::OFFICER, 'ds.delete' => self::OFFICER, 'ds.field' => self::OFFICER, 'ds.plan' => self::OFFICER,
        'ds.pref' => self::OFFICER, 'ds.note' => self::OFFICER, 'ds.review' => self::OFFICER, 'ds.put' => self::OFFICER,
        'photo.preview' => self::OFFICER, 'photo.import' => self::OFFICER, 'photo.update' => self::OFFICER, 'photo.rows' => self::OFFICER, 'photo.delete' => self::OFFICER,
        'ds.role' => self::OFFICER, 'ds.absent' => self::OFFICER, 'ds.score' => self::OFFICER, 'ds.zone' => self::OFFICER, 'ds.dispatch' => self::OFFICER, 'ds.zones' => self::OFFICER,
        'user.invite' => self::OFFICER, 'user.role' => self::OFFICER, 'user.delete' => self::OFFICER,
    ];

    private Store $store;

    public function __construct(private Db $db, private Auth $auth)
    {
        $this->store = new Store($db);
    }

    public function state(array $user): array
    {
        // « Voir comme » : le propriétaire reçoit exactement ce que recevrait ce membre (mêmes filtres serveur)
        $imp = $user['role'] === 'owner' ? Auth::impersonating() : null;
        if ($imp !== null && $this->store->memberExists($imp)) {
            // rôle réel du compte rattaché à ce membre (R4/R5 → vue R4/R5) ; sans compte : vue membre
            $acc = $this->db->value('SELECT role FROM users WHERE member_id = ?', [$imp]);
            $role = $acc === 'officer' ? 'officer' : 'member';
            $view = ['id' => $user['id'], 'login' => $user['login'], 'role' => $role, 'member_id' => $imp, 'lang' => $user['lang']];
            return $this->state($view) + ['impersonating' => ['member_id' => $imp, 'name' => $this->store->members()[$imp]['name'] ?? '', 'by' => $user['login']]];
        }
        $officer = Auth::isOfficer($user);
        // Ancien membre (rang EX) : plus aucune donnée de l'alliance, seulement un message
        if (!$officer && $this->isExMember($user)) {
            $st = $this->store->settings();
            return ['me' => ['id' => $user['id'], 'login' => $user['login'], 'role' => $user['role'], 'member_id' => $user['member_id'] ?? '', 'lang' => $user['lang']],
                'excluded' => true, 'settings' => ['color' => $st['color'] ?? '', 'logo' => $st['logo'] ?? null, 'tag' => $st['tag'] ?? ''],
                'members' => new stdClass(), 'weeks' => new stdClass(), 'ds' => new stdClass(), 'today' => date('Y-m-d')];
        }
        $out = [
            'me' => ['id' => $user['id'], 'login' => $user['login'], 'role' => $user['role'], 'member_id' => $user['member_id'] ?? '', 'lang' => $user['lang']],
            'settings' => $this->store->settings(),
            'members' => $this->membersFor($officer) ?: new stdClass(),
            'weeks' => $this->weeksFor($user, $officer) ?: new stdClass(),
            'ds' => $this->dsFrom($officer) ?: new stdClass(),
            'today' => date('Y-m-d'),
            'tz' => date_default_timezone_get(),
            'prefs' => $this->prefs((int)$user['id']),
            'version' => app_version(),
            // mes photos (la plus récente d'abord) : dernière photo, évolution et historique ; jamais celles des autres
            'myPhotos' => ($user['member_id'] ?? '') !== '' ? $this->store->memberPhotos((string)$user['member_id'], 52) : [],
        ];
        if ($officer) {
            $out['photos'] = $this->store->photos();
            $out['photoCmp'] = $this->store->photoCompare();
            $out['accounts'] = $this->store->users();
            $out['groups'] = $this->store->groups() ?: new stdClass();
            $out['notes'] = $this->store->memberNotes() ?: new stdClass();
        }
        return $out;
    }

    /** Desert Storm à partir du dimanche de la première semaine affichée. */
    private function dsFrom(bool $officer = true): array
    {
        $E = $this->store->ds();
        // les absences (no-show) et scores individuels sont internes aux R4/R5
        if (!$officer) foreach ($E as &$e) { foreach ($e['assign'] as &$a) unset($a['absent'], $a['score']); unset($a); } unset($e);
        $start = (string)($this->store->settings()['startWeek'] ?? '');
        if ($start === '') return $E;
        $from = Rules::tDate($start, 0)->format('Y-m-d');
        return array_filter($E, fn($e) => (string)$e['date'] >= $from);
    }

    private function prefs(int $uid): array
    {
        $r = $this->db->one('SELECT tz, time_mode FROM user_prefs WHERE user_id = ?', [$uid]);
        return ['tz' => (string)($r['tz'] ?? ''), 'mode' => (string)($r['time_mode'] ?? 'st')];
    }

    private function isExMember(array $user): bool
    {
        $mid = (string)($user['member_id'] ?? '');
        return $mid !== '' && $this->db->value('SELECT rank_code FROM members WHERE id=?', [$mid]) === 'EX';
    }

    /** La note de la fiche membre est interne aux R4/R5. */
    private function membersFor(bool $officer): array
    {
        $M = $this->store->members();
        if (!$officer) foreach ($M as &$m) $m['note'] = '';
        unset($m);
        return $M;
    }

    /**
     * Ce que reçoit l'utilisateur pour chaque semaine :
     *  - un membre ne reçoit pas les conducteurs/VIP d'une semaine non publiée ;
     *  - chaque annonce porte forMe (elle vise l'utilisateur) ; un membre ne reçoit que les siennes,
     *    sans la liste des autres destinataires.
     */
    private function weeksFor(array $user, bool $officer): array
    {
        $W = $this->store->weeks();
        // rien avant la première semaine affichée (réglage startWeek)
        $start = (string)($this->store->settings()['startWeek'] ?? '');
        if ($start !== '') $W = array_filter($W, fn($k) => strcmp((string)$k, $start) >= 0, ARRAY_FILTER_USE_KEY);
        $me = $this->audienceOf($user);
        foreach ($W as &$w) {
            if (!$officer && empty($w['trainPub'])) $w['train'] = [];
            $keep = [];
            foreach ($w['ann'] as $id => $a) {
                $a['forMe'] = self::annForMe($a, $me);
                if (!$officer) {
                    if (!$a['forMe']) continue;
                    $a['tag'] = self::annTag($a, $me);
                    $a['targets'] = [];
                }
                $keep[$id] = $a;
            }
            $w['ann'] = $keep ?: new stdClass();
        }
        unset($w);
        return $W;
    }

    /** Rang, équipes Desert Storm (« idEvénement:A ») et groupes du membre rattaché au compte. */
    private function audienceOf(array $user): array
    {
        $mid = (string)($user['member_id'] ?? '');
        if ($mid === '') return ['mid' => '', 'rank' => '', 'teams' => [], 'groups' => []];
        $teams = array_map(fn($r) => $r['event_id'] . ':' . $r['team'], $this->db->all("SELECT event_id, team FROM ds_assign WHERE member_id=? AND team IN ('A','B')", [$mid]));
        $groups = [];
        foreach ($this->store->groups() as $gid => $g) if (in_array($mid, $g['members'], true)) $groups[$gid] = $g['name'];
        return ['mid' => $mid, 'rank' => (string)$this->db->value('SELECT rank_code FROM members WHERE id=?', [$mid]), 'teams' => $teams, 'groups' => $groups];
    }

    private static function annForMe(array $a, array $me): bool
    {
        $t = (array)$a['targets'];
        return match ($a['aud']) {
            'all' => true,
            'rank' => $me['rank'] !== '' && in_array($me['rank'], $t, true),
            'team' => (bool)array_intersect($me['teams'], $t),
            'group' => (bool)array_intersect(array_keys($me['groups']), $t),
            'members' => $me['mid'] !== '' && in_array($me['mid'], $t, true),
            default => false,
        };
    }

    /** Libellé montré au membre : pourquoi il reçoit l'annonce. */
    private static function annTag(array $a, array $me): string
    {
        $t = (array)$a['targets'];
        return match ($a['aud']) {
            'rank' => $me['rank'],
            'team' => implode(', ', array_map(fn($x) => substr($x, -1), array_intersect($me['teams'], $t))),
            'group' => implode(', ', array_values(array_intersect_key($me['groups'], array_flip($t)))),
            default => '',
        };
    }

    public function op(array $user, string $op, array $p): array
    {
        // « Voir comme » : le propriétaire agit à la place du membre, avec les droits de ce membre.
        // Le journal garde les deux : compte réel (user_id) et membre visualisé (_as).
        $as = null;
        $imp = $user['role'] === 'owner' ? Auth::impersonating() : null;
        if ($imp !== null && $this->store->memberExists($imp) && !in_array($op, ['impersonate.stop', 'me.lang', 'me.prefs'], true)) {
            $acc = $this->db->value('SELECT role FROM users WHERE member_id = ?', [$imp]);
            $as = (string)($this->store->members()[$imp]['name'] ?? $imp);
            $user = ['id' => $user['id'], 'login' => $user['login'], 'role' => $acc === 'officer' ? 'officer' : 'member', 'member_id' => $imp, 'lang' => $user['lang']];
        }
        try { return $this->opRun($user, $op, $p, $as); }
        catch (ApiError $e) {
            // tentative refusée (droits, vote clos…) : tracée
            if ($e->status === 403) $this->store->audit((int)$user['id'], 'denied', ['op' => $op, 'opName' => $op, 'why' => $e->key] + ($as !== null ? ['_as' => $as] : []));
            throw $e;
        }
    }

    private function opRun(array $user, string $op, array $p, ?string $as = null): array
    {
        $need = self::OPS[$op] ?? null;
        if ($need === null) throw new ApiError('err_bad_request', 400);
        if ($need === self::OFFICER && !Auth::isOfficer($user)) throw new ApiError('w_denied', 403);
        // un ancien membre (EX) ne peut plus rien modifier (inscription Desert Storm comprise)
        if ($need === self::MEMBER && !in_array($op, ['me.lang', 'me.prefs', 'impersonate.stop'], true) && !Auth::isOfficer($user) && $this->isExMember($user)) throw new ApiError('w_denied', 403);
        $res = $this->db->tx(fn() => $this->run($user, $op, $p)) ?? [];
        // lectures pures (aperçu, consultation) : rien à tracer
        if (!in_array($op, ['photo.preview', 'photo.rows'], true))
            $this->store->audit($user['id'], $op, $p + ($as !== null ? ['_as' => $as] : []));
        return ['ok' => true] + $res;
    }

    /* ---------------- validation ---------------- */

    private static function str(array $p, string $k, int $max = 400): string
    {
        $v = $p[$k] ?? '';
        if (!is_scalar($v)) throw new ApiError('err_bad_request');
        return mb_substr(trim((string)$v), 0, $max);
    }

    private static function int(array $p, string $k, int $min, int $max): int
    {
        $v = $p[$k] ?? null;
        if (!is_numeric($v) || (int)$v < $min || (int)$v > $max) throw new ApiError('err_bad_request');
        return (int)$v;
    }

    private static function week(array $p): string
    {
        $wk = self::str($p, 'week', 8);
        if (!Rules::isValidWeek($wk)) throw new ApiError('err_bad_request');
        return $wk;
    }

    private function member(array $p, string $k = 'member', bool $allowEmpty = false): string
    {
        $id = self::str($p, $k, 16);
        if ($id === '' && $allowEmpty) return '';
        if (!$this->store->memberExists($id)) throw new ApiError('err_unknown_member', 404);
        return $id;
    }

    private function event(array $p): string
    {
        $id = self::str($p, 'event', 20);
        if (!$this->db->value('SELECT 1 FROM ds_events WHERE id=?', [$id])) throw new ApiError('err_not_found', 404);
        return $id;
    }

    /**
     * Date de la mesure des dons (AAAA-MM-JJ) : obligatoire et cohérente avec la semaine
     * (lundi → samedi de la semaine, ou le dimanche de collecte qui suit). Pas de date future.
     */
    private static function donDate(array $p, string $wk): string
    {
        $d = self::str($p, 'date', 10);
        $dt = preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) ? DateTimeImmutable::createFromFormat('!Y-m-d', $d, new DateTimeZone('UTC')) : false;
        if (!$dt || $dt->format('Y-m-d') !== $d) throw new ApiError('err_don_date');
        if (Rules::donWeek($dt) !== $wk) throw new ApiError('err_don_week', 409, ['week' => Rules::donWeek($dt)]);
        if ($d > date('Y-m-d')) throw new ApiError('err_don_date');
        return $d;
    }

    /** Date d'un dimanche (AAAA-MM-JJ), ou vide. */
    private static function sunday(string $v): string
    {
        if ($v === '') return '';
        $d = DateTimeImmutable::createFromFormat('!Y-m-d', $v, new DateTimeZone('UTC'));
        if (!$d || $d->format('Y-m-d') !== $v || $d->format('w') !== '0') throw new ApiError('err_rampage_sunday');
        return $v;
    }

    /** Première semaine affichée : « 2026-W47 », ou vide (pas de limite). */
    private static function startWeek(string $v): string
    {
        if ($v !== '' && !Rules::isValidWeek($v)) throw new ApiError('err_bad_request');
        return $v;
    }

    /** Couleur d'accent : #rrggbb, ou vide pour la couleur d'origine. */
    private static function color(string $v): string
    {
        if ($v === '') return '';
        if (!preg_match('/^#[0-9a-fA-F]{6}$/', $v)) throw new ApiError('err_bad_request');
        return strtolower($v);
    }

    /** Refuse toute modification d'un jour VS ou des dons verrouillés. */
    private function unlocked(array $p, string $slot): void
    {
        if ($this->store->isLocked(self::week($p), $slot)) throw new ApiError('err_locked', 409, ['slot' => $slot]);
    }

    private function group(array $p): int
    {
        $id = (int)ltrim(self::str($p, 'group', 12), 'g');
        if (!$this->db->value('SELECT 1 FROM alliance_groups WHERE id=?', [$id])) throw new ApiError('err_not_found', 404);
        return $id;
    }

    private static function oneOf(string $v, array $allowed): string
    {
        if (!in_array($v, $allowed, true)) throw new ApiError('err_bad_request');
        return $v;
    }

    /**
     * Lignes collées d'une photo → [{n, name, rank, power, mid, why}] ; why : '' valide, 'unknown' pseudo inconnu
     * (gardé, rattachable plus tard), 'format' / 'rank' / 'power' illisible, 'dup' membre déjà présent plus haut.
     */
    private const PHOTO_MAX_LINES = 2000, PHOTO_MAX_CHARS = 250000;

    private function photoParse(string $text): array
    {
        $members = $this->store->members(); $out = []; $seen = [];
        foreach (preg_split('/\r?\n/', $text) as $i => $line) {
            if (trim($line) === '') continue;
            $r = Rules::parsePhotoLine($line);
            $mid = $r['why'] === '' ? Rules::findMember($members, $r['name']) : null;
            $why = $r['why'] !== '' ? $r['why'] : ($mid === null ? 'unknown' : (isset($seen[$mid]) ? 'dup' : ''));
            $dupOf = $why === 'dup' ? $seen[$mid] : null;          // ligne où ce membre figure déjà
            if ($mid !== null && !isset($seen[$mid])) $seen[$mid] = $i + 1;
            $out[] = ['n' => $i + 1, 'line' => mb_substr(trim($line), 0, 120), 'name' => $r['name'], 'rank' => $r['rank'], 'power' => $r['power'], 'hq' => $r['hq'], 'mid' => $why === 'dup' ? null : $mid, 'why' => $why]
                + ($dupOf !== null ? ['dupOf' => $dupOf] : []);
            if (count($out) > self::PHOTO_MAX_LINES) throw new ApiError('err_photo_too_big', 413, ['max' => self::PHOTO_MAX_LINES]);
        }
        return $out;
    }

    /* ---------------- opérations ---------------- */

    private function run(array $user, string $op, array $p): ?array
    {
        $S = $this->store;
        switch ($op) {
            case 'me.lang':
                $this->db->run('UPDATE users SET lang=? WHERE id=?', [self::oneOf(self::str($p, 'lang', 5), self::LANGS), $user['id']]);
                return null;

            case 'vs.set': {
                $raw = $p['value'] ?? null;
                $this->unlocked($p, 'd' . self::int($p, 'day', 1, Rules::VS_DAYS));
                $S->setVs(self::week($p), $this->member($p), self::int($p, 'day', 1, Rules::VS_DAYS),
                    ($raw === null || trim((string)$raw) === '') ? null : Rules::parseBig((string)$raw));
                return null;
            }
            case 'don.set': {
                $wk = self::week($p);
                $this->unlocked($p, 'don');
                $S->setDon($wk, $this->member($p), Rules::parseNum((string)($p['value'] ?? '')), self::donDate($p, $wk));
                return null;
            }

            case 'vs.import': {
                $wk = self::week($p);
                $day = self::oneOf(self::str($p, 'day', 3), ['d1', 'd2', 'd3', 'd4', 'd5', 'don']);
                $this->unlocked($p, $day);
                $on = $day === 'don' ? self::donDate($p, $wk) : null;
                // ligne par ligne : celles qui ne passent pas sont renvoyées (numéro, texte, raison) pour être corrigées
                $members = $S->members(); $n = 0; $unknown = []; $failed = [];
                foreach (preg_split('/\r?\n/', self::str($p, 'text', 20000)) as $i => $line) {
                    if (trim($line) === '') continue;
                    $r = Rules::parseLines($line, $day === 'don')[0] ?? null;
                    if ($r === null) {
                        // illisible : on renvoie au moins le pseudo supposé (sans le rang de tête) pour correction
                        $guess = trim((string)preg_replace('/^#?\d+\s*[.)\-–]\s*/u', '', trim($line)));
                        $failed[] = ['n' => $i + 1, 'line' => mb_substr(trim($line), 0, 120), 'why' => 'format', 'name' => mb_substr($guess, 0, 100), 'val' => null];
                        continue;
                    }
                    $mid = Rules::findMember($members, $r['name']);
                    if ($mid === null) { $unknown[] = $r['name']; $failed[] = ['n' => $i + 1, 'line' => mb_substr(trim($line), 0, 120), 'why' => 'unknown', 'name' => $r['name'], 'val' => $r['val']]; continue; }
                    if ($day === 'don') $S->setDon($wk, $mid, $r['val'], $on); else $S->setVs($wk, $mid, (int)substr($day, 1), $r['val']);
                    $n++;
                }
                return ['n' => $n, 'unknown' => $unknown, 'failed' => $failed];
            }

            case 'train.set': {
                $f = self::oneOf(self::str($p, 'field', 10), ['conductor', 'vip', 'note']);
                $v = self::str($p, 'value', 200);
                if ($f !== 'note' && $v !== '') {
                    $this->member(['member' => $v]);
                    // un exclu (§5.3 sur S-1) ne peut pas être choisi
                    $wk = self::week($p);
                    $data = $S->data();
                    $el = Rules::eligibility($data, $wk);
                    if (isset($el['banned'][$v])) throw new ApiError('err_banned', 409);
                    // une même personne ne peut pas être conducteur ET VIP dans la semaine
                    $other = $f === 'conductor' ? 'vip' : 'conductor';
                    foreach ($data['weeks'][$wk]['train'] ?? [] as $d)
                        if ((string)($d[$other] ?? '') === $v) throw new ApiError('err_cond_vip', 409);
                }
                $S->setTrainField(self::week($p), self::int($p, 'day', 0, 6), $f, $v);
                return null;
            }

            case 'train.generate':
            case 'forecast.validate': {
                // train.generate : planning de la semaine affichée ; forecast.validate : semaine suivante
                $wk = self::week($p);
                $target = $op === 'forecast.validate' ? Rules::weekShift($wk, 1) : $wk;
                $data = $S->data();
                if ($op === 'forecast.validate' && !Rules::vsComplete($data, $wk)) throw new ApiError('err_vs_incomplete', 409);
                $plan = Rules::planTrain($data, $target);
                if (!$plan['rk']) throw new ApiError(Rules::ranking($data, Rules::weekShift($target, -1)) ? 'gen_allbanned' : 'gen_nores', 409);
                $S->writeTrainPlan($target, $plan['cond'], $plan['vip']);
                // nouveau planning : à relire et republier
                $unpub = $S->setTrainPublished($target, false, null);
                return ['week' => $target, 'excluded' => count($plan['ban']), 'unpublished' => $unpub];
            }

            case 'train.publish': {
                $wk = self::week($p);
                $on = !empty($p['on']);
                if ($on && !$S->hasTrainPlan($wk)) throw new ApiError('err_train_empty', 409);
                $S->setTrainPublished($wk, $on, (int)$user['id']);
                return ['published' => $on];
            }

            case 'book.set': {
                $this->unlocked($p, 'book');
                $wk = self::week($p); $day = self::int($p, 'day', 0, 6); $cat = self::oneOf(self::str($p, 'cat', 8), Store::BOOK_CATS); $pos = self::int($p, 'pos', 1, 3);
                if (array_key_exists('value', $p)) {
                    // résultat obtenu (« 1.2M », « 850K », « 12 ») ; vide = effacé
                    $raw = self::str($p, 'value', 30);
                    $v = $raw === '' ? null : Rules::parseDamage($raw);
                    if ($raw !== '' && ($v === null || $v < 0)) throw new ApiError('err_rampage_value');
                    $S->setBookValue($wk, $day, $cat, $pos, $v);
                    return ['value' => $v];
                }
                $S->setBook($wk, $day, $cat, $pos, $this->member($p, 'member', true));
                return null;
            }
            case 'week.vsMode':
                // mode des objectifs VS choisi chaque semaine (Résultats > roue dentée)
                // seul le mode se choisit ici ; sa limite haute est définie dans les Règles
                $S->setWeekVsMode(self::week($p), self::oneOf(self::str($p, 'mode', 8), array_merge(['normal'], array_map('strval', array_keys(Rules::vsModes($S->settings()))))), 0);
                return null;
            case 'week.vsInfo':
                // réglages de la semaine : type de ligue, tier, adversaire du VS et son serveur
                $S->setWeekVsInfo(self::week($p), trim(self::str($p, 'league', 40)), trim(self::str($p, 'opp', 80)), trim(self::str($p, 'tier', 20)), trim(self::str($p, 'server', 20)));
                return null;
            case 'week.vsExcl':
                // exclure un jour VS du calcul des objectifs de la semaine (ex. jour de test avant de passer en économie)
                // … ou le classement des dons (day = « don »)
                $S->setWeekVsExcl(self::week($p), self::oneOf(self::str($p, 'day', 3), ['d1', 'd2', 'd3', 'd4', 'd5', 'don']), !empty($p['value']));
                return null;
            case 'settings.vsModes': {
                // modes VS de l'alliance (Règles) : nom + limite haute par jour ; 10 au plus
                $list = []; $seen = [];
                foreach (array_slice((array)($p['modes'] ?? []), 0, 10) as $m) {
                    if (!is_array($m)) throw new ApiError('err_bad_request');
                    $name = mb_substr(trim((string)($m['name'] ?? '')), 0, 40);
                    $max = Rules::parseBig((string)($m['max'] ?? ''));
                    if ($name === '' || $max <= 0) throw new ApiError('err_vs_mode');
                    $id = (string)($m['id'] ?? '');
                    if (!preg_match('/^[a-z0-9]{1,8}$/', $id) || $id === 'normal' || isset($seen[$id])) $id = 'm' . substr(bin2hex(random_bytes(4)), 0, 6);
                    $seen[$id] = true;
                    $list[] = ['id' => $id, 'name' => $name, 'max' => $max];
                }
                $S->setSetting('vsModes', $list);
                return null;
            }
            case 'mvp.set':
                $this->unlocked($p, 'book');
                $S->setMvp(self::week($p), $this->member($p, 'member', true));
                return null;

            case 'ann.add': {
                $txt = self::str($p, 'text', 400);
                if ($txt === '') throw new ApiError('ann_empty');
                $day = ($p['day'] ?? '') === '' || ($p['day'] ?? null) === null ? null : self::int($p, 'day', 0, 6);
                $aud = self::oneOf(self::str($p, 'aud', 10) ?: 'all', ['all', 'rank', 'team', 'group', 'members']);
                $raw = array_values(array_unique(array_map('strval', array_filter((array)($p['targets'] ?? []), 'is_scalar'))));
                $targets = match ($aud) {
                    'all' => [],
                    'rank' => array_values(array_intersect($raw, ['R1', 'R2', 'R3', 'R4', 'R5'])),
                    'team' => array_values(array_filter($raw, fn($x) => preg_match('/^(.{1,20}):[AB]$/', $x, $m) && $this->db->value('SELECT 1 FROM ds_events WHERE id=?', [$m[1]]))),
                    'group' => array_values(array_intersect($raw, array_keys($S->groups()))),
                    'members' => array_values(array_filter($raw, fn($x) => $S->memberExists($x))),
                };
                if ($aud !== 'all' && !$targets) throw new ApiError('err_ann_targets');
                $S->addAnnouncement(self::week($p), $txt, $day, !empty($p['imp']), $user['id'], $aud, array_slice($targets, 0, 200));
                return null;
            }

            case 'group.create': {
                $name = self::str($p, 'name', 60);
                if ($name === '') throw new ApiError('err_bad_request');
                return ['id' => $S->groupCreate($name)];
            }
            case 'group.rename': {
                $name = self::str($p, 'name', 60);
                if ($name === '') throw new ApiError('err_bad_request');
                $S->groupRename($this->group($p), $name);
                return null;
            }
            case 'group.delete':
                $S->groupDelete($this->group($p));
                return null;
            case 'group.member':
                $S->groupSetMember($this->group($p), $this->member($p), !empty($p['in']));
                return null;

            case 'note.add': {
                $txt = self::str($p, 'text', 1000);
                if ($txt === '') throw new ApiError('err_bad_request');
                $S->addNote($this->member($p), $txt, (int)$user['id']);
                return null;
            }
            case 'note.delete': {
                // l'auteur ou le propriétaire
                $id = self::int($p, 'id', 1, PHP_INT_MAX);
                $author = $this->db->value('SELECT author_id FROM member_notes WHERE id=?', [$id]);
                if ($author === null) throw new ApiError('err_not_found', 404);
                if ((int)$author !== (int)$user['id'] && $user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $this->db->run('DELETE FROM member_notes WHERE id=?', [$id]);
                return null;
            }

            case 'impersonate.start': {
                // réservé au propriétaire ; consultation seulement (voir op())
                if ($user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $mid = $this->member($p);
                Auth::setImpersonation($mid);
                return ['member' => $mid];
            }
            case 'impersonate.stop':
                Auth::setImpersonation(null);
                return null;

            case 'identity.logo': {
                if ($user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $data = (string)($p['data'] ?? '');
                if ($data === '') { Branding::removeLogo($S); return null; }
                Branding::saveLogo($S, $data);
                return null;
            }
            case 'ann.toggle':
                $this->db->run('UPDATE announcements SET important = 1 - important WHERE id=?', [self::annId($p)]);
                return null;
            case 'ann.delete':
                $this->db->run('DELETE FROM announcements WHERE id=?', [self::annId($p)]);
                return null;

            case 'member.update': {
                $id = $this->member($p, 'id');
                $f = self::oneOf(self::str($p, 'field', 10), ['name', 'rank', 'power', 'hq', 'active', 'note']);
                $raw = $p['value'] ?? '';
                $v = match ($f) {
                    'name' => self::str($p, 'value', 100),
                    'rank' => self::oneOf(self::str($p, 'value', 2), Rules::RANKS),
                    'power' => Rules::parseBig((string)$raw),
                    'hq' => min(99, max(0, (int)preg_replace('/\D/', '', (string)$raw))),
                    'active' => !empty($raw) && $raw !== 'false' ? 1 : 0,
                    'note' => self::str($p, 'value', 500),
                };
                if ($f === 'name') {
                    if ($v === '') throw new ApiError('err_bad_request');
                    $other = Rules::findMember($S->members(), $v);
                    if ($other !== null && $other !== $id) throw new ApiError('err_name_taken', 409);
                }
                $S->updateMember($id, $f, $v);
                return null;
            }
            case 'member.bulkAdd': {
                $n = 0; $members = $S->members();
                foreach (preg_split('/\r?\n/', self::str($p, 'text', 20000)) as $l) {
                    $l = trim($l); if ($l === '') continue;
                    $parts = preg_split('/\s*[;|\t]\s*/u', $l);
                    $name = mb_substr(trim($parts[0] ?? ''), 0, 100);
                    if ($name === '' || Rules::findMember($members, $name) !== null) continue;
                    $r = strtoupper(trim($parts[1] ?? ''));
                    $id = $S->addMember($name, in_array($r, Rules::RANKS, true) ? $r : 'R1', Rules::parseBig($parts[2] ?? ''), min(99, max(0, (int)preg_replace('/\D/', '', (string)($parts[3] ?? '')))));
                    $members[$id] = ['name' => $name];
                    $n++;
                }
                return ['n' => $n];
            }
            case 'member.delete':
                // suppression définitive (historique compris) : réservée au propriétaire
                if ($user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $S->deleteMember($this->member($p, 'id'));
                return null;

            case 'settings.set': {
                // identité de l'alliance (nom, tag, sous-titre, couleur) : propriétaire uniquement
                if (in_array((string)($p['key'] ?? ''), ['name', 'tag', 'subtitle', 'color'], true) && $user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $k = self::oneOf(self::str($p, 'key', 20), ['name', 'tag', 'subtitle', 'color', 'startWeek', 'dsCloseDay', 'dsCloseTime', 'rampageAnchor', 'serverUtcOffset', 'vsMin', 'vsMax', 'vsChests', 'donMin', 'vsReq', 'donReq', 'vsFloor', 'donFloor', 'vipMode', 'avoidRepeat', 'dsMain', 'dsSubs']);
                $raw = $p['value'] ?? '';
                $v = match ($k) {
                    'name' => self::str($p, 'value', 60) ?: 'Mon alliance',
                    'tag' => self::str($p, 'value', 8),
                    'subtitle' => self::str($p, 'value', 80),
                    'color' => self::color(self::str($p, 'value', 20)),
                    'vsMin' => Rules::parseBig((string)$raw),
                    'vsMax' => Rules::parseBig((string)$raw),   // limite haute du mode économie (règle de l'alliance)
                    'vsChests' => max(0, min(99, Rules::parseNum((string)$raw))),   // coffres VS obtenus en atteignant l'objectif du jour
                    'donMin' => Rules::parseNum((string)$raw),
                    'vsReq', 'donReq', 'vsFloor', 'donFloor' => max(0, min(100, Rules::parseNum((string)$raw))),
                    'dsMain', 'dsSubs' => max(0, min(100, Rules::parseNum((string)$raw))),
                    'vipMode' => self::oneOf((string)$raw, ['next7', 'rotation']),
                    'avoidRepeat' => !empty($raw) && $raw !== 'false',
                    'startWeek' => self::startWeek(self::str($p, 'value', 8)),
                    'rampageAnchor' => self::sunday(self::str($p, 'value', 10)),
                    'serverUtcOffset' => is_numeric(trim((string)$raw)) ? max(-12, min(14, (int)round((float)trim((string)$raw)))) : throw new ApiError('err_bad_request'),
                    'dsCloseDay' => max(0, min(6, Rules::parseNum((string)$raw))),
                    'dsCloseTime' => preg_match('/^([01]?\d|2[0-3]):[0-5]\d$/', self::str($p, 'value', 5)) ? self::str($p, 'value', 5) : throw new ApiError('err_bad_request'),
                };
                $S->setSetting($k, $v);
                return null;
            }
            case 'settings.lists': {
                $b = []; $ph = [];
                foreach ((array)($p['buildings'] ?? []) as $x) {
                    $n = mb_substr(trim((string)($x['n'] ?? '')), 0, 80);
                    if ($n !== '') $b[] = ['n' => $n, 'c' => max(0, min(50, (int)($x['c'] ?? 0)))];
                }
                foreach ((array)($p['phases'] ?? []) as $x) { $x = mb_substr(trim((string)$x), 0, 80); if ($x !== '') $ph[] = $x; }
                $S->setSetting('buildings', $b);
                $S->setSetting('phases', $ph ?: default_settings()['phases']);
                return null;
            }

            /* ---------- Desert Storm ---------- */
            case 'ds.create': {
                $d = self::str($p, 'date', 10);
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) || !strtotime($d)) throw new ApiError('ds_choose_date');
                return ['id' => $S->dsCreate($d)];
            }
            case 'ds.delete': $S->dsDelete($this->event($p)); return null;
            case 'ds.field':
                $f = self::oneOf(self::str($p, 'field', 10), ['timeA', 'timeB', 'oppA', 'oppB', 'resultA', 'resultB', 'outcomeA', 'outcomeB']);
                // issue du match : W = victoire, L = défaite, vide = non renseignée
                $v = str_starts_with($f, 'outcome') ? self::oneOf(self::str($p, 'value', 1), ['', 'W', 'L']) : self::str($p, 'value', 200);
                $S->dsField($this->event($p), $f, $v);
                return null;
            case 'ds.plan':
                $S->dsPlan($this->event($p), self::oneOf(self::str($p, 'team', 1), ['A', 'B']), self::int($p, 'i', 0, 9), self::str($p, 'value', 2000));
                return null;
            case 'ds.pref': {
                $pref = self::str($p, 'pref', 2);
                if ($pref !== '') self::oneOf($pref, Store::PREFS);
                $S->dsSignup($this->event($p), $this->member($p), $pref, null, 'officer');
                return null;
            }
            case 'results.lock': {
                // verrouiller / déverrouiller : R4/R5 (jours VS, dons, livre d'alliance, Rampage Boss)
                $wk = self::week($p);
                $slot = self::oneOf(self::str($p, 'slot', 4), ['d1', 'd2', 'd3', 'd4', 'd5', 'don', 'book', 'rb']);
                $on = !empty($p['on']);
                $S->setLock($wk, $slot, $on, (int)$user['id']);
                return null;
            }
            case 'me.prefs': {
                // fuseau horaire local (IANA, ex. Europe/Paris ; vide = celui du téléphone) et heure affichée
                $tz = self::str($p, 'tz', 64);
                if ($tz !== '' && !in_array($tz, timezone_identifiers_list(), true)) throw new ApiError('err_bad_request');
                $mode = self::oneOf(self::str($p, 'mode', 5) ?: 'st', ['st', 'local']);
                $this->db->upsert('user_prefs', ['user_id' => (int)$user['id'], 'tz' => $tz, 'time_mode' => $mode], ['user_id']);
                return null;
            }
            case 'rampage.set': {
                // chacun saisit ses propres dégâts ; un R4/R5 peut corriger ceux d'un membre (paramètre member)
                $wk = self::week($p);
                if (!Rules::isRampageWeek($wk, (string)($S->settings()['rampageAnchor'] ?? ''))) throw new ApiError('err_rampage_week', 409);
                $mid = Auth::isOfficer($user) && !empty($p['member']) ? $this->member($p) : (string)($user['member_id'] ?? '');
                if ($mid === '' || !$S->memberExists($mid)) throw new ApiError('err_no_member', 403);
                $this->unlocked($p, 'rb');
                $raw = self::str($p, 'value', 30);
                $dmg = $raw === '' ? null : Rules::parseDamage($raw);
                if ($raw !== '' && ($dmg === null || $dmg < 0 || $dmg > 100000000000000)) throw new ApiError('err_rampage_value');
                // un score par boss (total des dégâts sur ce boss) : rangé en attaque n° 1
                $S->setRampage($wk, $mid, self::int($p, 'boss', 1, 3), 1, $dmg);
                return ['value' => $dmg];
            }
            case 'rampage.rank': {
                $wk = self::week($p);
                if (!Rules::isRampageWeek($wk, (string)($S->settings()['rampageAnchor'] ?? ''))) throw new ApiError('err_rampage_week', 409);
                $mid = Auth::isOfficer($user) && !empty($p['member']) ? $this->member($p) : (string)($user['member_id'] ?? '');
                if ($mid === '' || !$S->memberExists($mid)) throw new ApiError('err_no_member', 403);
                $this->unlocked($p, 'rb');
                $raw = preg_replace('/[^\d]/', '', self::str($p, 'value', 10));   // « 12 », « #12 », « 12e » → 12
                $r = $raw === '' ? null : (int)$raw;
                if ($r !== null && ($r < 1 || $r > 99999)) throw new ApiError('err_rb_rank');
                $S->setRampageRank($wk, $mid, $r);
                return ['value' => $r];
            }
            case 'rampage.alliance': {
                $wk = self::week($p);
                if (!Rules::isRampageWeek($wk, (string)($S->settings()['rampageAnchor'] ?? ''))) throw new ApiError('err_rampage_week', 409);
                $this->unlocked($p, 'rb');
                $raw = self::str($p, 'value', 30);
                $v = $raw === '' ? null : Rules::parseDamage($raw);
                if ($raw !== '' && ($v === null || $v < 0 || $v > 10000000000000000)) throw new ApiError('err_rampage_value');
                $S->setRampageAlliance($wk, $v, (int)$user['id']);
                return ['value' => $v];
            }
            case 'ds.self': {
                // un membre ne peut inscrire QUE le pseudo rattaché à son compte
                $mid = (string)($user['member_id'] ?? '');
                if ($mid === '' || !$this->store->memberExists($mid)) throw new ApiError('err_no_member', 403);
                $m = $S->members()[$mid];
                if (!Rules::isActive($m)) throw new ApiError('w_denied', 403);
                // vote clos (mercredi 20:00 par défaut) : seuls les R4/R5 peuvent encore modifier
                $evId = $this->event($p);
                $ev = $S->dsEvent($evId);
                if (!Auth::isOfficer($user) && new DateTimeImmutable() >= new DateTimeImmutable($ev['closeAt'])) throw new ApiError('err_ds_closed', 409);
                $pref = self::oneOf(self::str($p, 'pref', 2), Store::PREFS);
                // rôle souhaité : titulaire ou remplaçant (obligatoire sauf pour « absent »)
                $role = $pref === 'X' ? '' : self::oneOf(self::str($p, 'role', 4), ['main', 'sub']);
                $S->dsSignup($evId, $mid, $pref, self::str($p, 'note', 200), Auth::isOfficer($user) ? 'officer' : 'self', $role);
                return null;
            }
            case 'ds.note':
                $S->dsNote($this->event($p), $this->member($p), self::str($p, 'value', 200));
                return null;
            case 'ds.review': {
                $ev = $this->event($p);
                $st = self::oneOf(self::str($p, 'status', 3), ['ok', 'no']);
                $mids = !empty($p['all'])
                    ? array_column($this->db->all("SELECT member_id FROM ds_signups WHERE event_id=? AND source='self' AND status='pending'", [$ev]), 'member_id')
                    : [$this->member($p)];
                return ['n' => $S->dsReview($ev, $mids, $st)];
            }
            case 'ds.put':
                $S->dsPut($this->event($p), $this->member($p), self::oneOf(self::str($p, 'team', 1), ['A', 'B', '']));
                return null;
            case 'photo.preview':
            case 'photo.import':
            case 'photo.update': {
                $at = self::str($p, 'at', 16);
                $ts = preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $at) ? strtotime($at) : false;
                if ($ts === false || $ts > time() + 86400) throw new ApiError('err_photo_date');
                // jamais de coupure silencieuse : au-delà des limites, refus explicite
                $raw = (string)($p['text'] ?? '');
                if (mb_strlen($raw) > self::PHOTO_MAX_CHARS) throw new ApiError('err_photo_too_big', 413, ['max' => self::PHOTO_MAX_LINES]);
                $rows = $this->photoParse(self::str($p, 'text', self::PHOTO_MAX_CHARS));
                if ($op === 'photo.preview') return ['rows' => $rows];
                $ok = array_values(array_filter($rows, fn($r) => $r['why'] === '' || $r['why'] === 'unknown'));
                if (!$ok) throw new ApiError('err_photo_empty');
                $keep = array_map(fn($r) => ['mid' => $r['mid'], 'name' => $r['name'], 'rank' => $r['rank'], 'power' => $r['power'], 'hq' => $r['hq']], $ok);
                if ($op === 'photo.update') {
                    // modification d'une photo existante : date et contenu remplacés
                    $res = $S->photoUpdate(self::int($p, 'id', 1, PHP_INT_MAX), $at, $keep);
                    if ($res === null) throw new ApiError('err_not_found', 404);
                } else $res = $S->photoAdd($at, $keep, (int)$user['id']);
                return $res + ['n' => count($ok), 'unknown' => count(array_filter($ok, fn($r) => $r['mid'] === null)), 'skipped' => count($rows) - count($ok)];
            }
            case 'photo.rows': return ['rows' => $S->photoRows(self::int($p, 'id', 1, PHP_INT_MAX))];
            case 'photo.delete': $S->photoDelete(self::int($p, 'id', 1, PHP_INT_MAX)); return null;

            case 'ds.role': $S->dsToggleRole($this->event($p), $this->member($p)); return null;
            case 'ds.absent': $S->dsAbsent($this->event($p), $this->member($p), !empty($p['value'])); return null;
            case 'ds.score': {
                // score du joueur : « 1,2M », « 850k », « 850000 » ; vide = effacé. Seulement pour un joueur affecté à une équipe.
                $raw = trim(self::str($p, 'value', 20));
                $sc = $raw === '' ? null : Rules::parseNum($raw);
                if ($sc !== null && ($sc < 0 || $sc > 1e13)) throw new ApiError('err_bad_request');
                if (!$S->dsScore($this->event($p), $this->member($p), $sc)) throw new ApiError('ds_score_unassigned', 409);
                return null;
            }
            case 'ds.zone': $S->dsZone($this->event($p), $this->member($p), self::str($p, 'value', 80)); return null;
            case 'ds.dispatch': {
                $ev = $this->event($p);
                $e = $S->dsEvent($ev); $members = $S->members(); $st = $S->settings();
                $cands = [];
                foreach ((array)$e['signups'] as $mid => $s) {
                    if ($s['status'] !== 'ok' || !in_array($s['pref'], ['A', 'B', 'AB'], true) || !Rules::isActive($members[$mid] ?? null)) continue;
                    $cands[] = ['mid' => (string)$mid, 'pref' => $s['pref'], 'power' => (int)$members[$mid]['power'], 'role' => (string)($s['role'] ?? '')];
                }
                if (!$cands) throw new ApiError('disp_none', 409);
                $assign = Rules::dispatch($cands, (int)($st['dsMain'] ?: 20), (int)($st['dsSubs'] ?: 10));
                $S->dsReplaceAssign($ev, array_map(fn($a) => $a + ['zone' => ''], $assign));
                $c = array_count_values(array_column($assign, 'team'));
                return ['a' => $c['A'] ?? 0, 'b' => $c['B'] ?? 0];
            }
            case 'ds.zones': {
                $ev = $this->event($p);
                $e = $S->dsEvent($ev); $members = $S->members(); $st = $S->settings();
                $n = 0;
                foreach (['A', 'B'] as $T) {
                    $mains = [];
                    foreach ((array)$e['assign'] as $mid => $a) if ($a['team'] === $T && $a['role'] !== 'sub' && isset($members[$mid]))
                        $mains[] = ['mid' => (string)$mid, 'power' => (int)$members[$mid]['power']];
                    foreach (Rules::zones($mains, $st['buildings'] ?? []) as $mid => $z) { $S->dsZone($ev, $mid, $z); $n++; }
                }
                if (!$n) throw new ApiError('zones_none', 409);
                return null;
            }

            /* ---------- comptes ---------- */
            case 'user.invite': {
                $mid = $this->member($p, 'member');
                $existing = $this->db->one('SELECT id, role FROM users WHERE member_id=?', [$mid]);
                $role = $existing ? $existing['role'] : self::oneOf(self::str($p, 'role', 10) ?: 'member', ['officer', 'member']);
                if ($role === 'owner' && $user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                if ($role === 'officer' && $user['role'] !== 'owner' && !$existing) $role = 'member'; // seul le owner nomme des officers
                $token = $this->auth->createInvite($mid, $role, $user['id']);
                return ['token' => $token, 'reset' => (bool)$existing];
            }
            case 'user.role': {
                if ($user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $uid = self::int($p, 'user', 1, PHP_INT_MAX);
                if ($uid === $user['id']) throw new ApiError('w_denied', 403);
                $this->db->run("UPDATE users SET role=? WHERE id=? AND role<>'owner'", [self::oneOf(self::str($p, 'role', 10), ['officer', 'member']), $uid]);
                return null;
            }
            case 'user.delete': {
                $uid = self::int($p, 'user', 1, PHP_INT_MAX);
                $target = $this->db->one('SELECT role FROM users WHERE id=?', [$uid]);
                if (!$target || $target['role'] === 'owner' || $uid === $user['id']) throw new ApiError('w_denied', 403);
                if ($target['role'] === 'officer' && $user['role'] !== 'owner') throw new ApiError('w_denied', 403);
                $this->db->run('DELETE FROM invites WHERE user_id=?', [$uid]);
                $this->db->run('DELETE FROM users WHERE id=?', [$uid]);
                return null;
            }
        }
        throw new ApiError('err_bad_request');
    }

    private static function annId(array $p): int
    {
        $id = (string)($p['id'] ?? '');
        if (!preg_match('/^a?(\d+)$/', $id, $m)) throw new ApiError('err_bad_request');
        return (int)$m[1];
    }
}
