<?php
declare(strict_types=1);

/**
 * Règles métier (cahier des charges §5), portées du prototype JS.
 *
 * Les fonctions travaillent sur un tableau « données » de la même forme que l'état envoyé au front :
 *   ['settings'=>[...], 'members'=>[id=>['name','rank','power','active','note']],
 *    'weeks'=>[wk=>['vs'=>[mid=>['d1'=>pts,...]], 'don'=>[mid=>montant], 'train'=>['d0'=>['conductor','vip','note'],...]]]]
 * VS : d1 = lundi … d5 = vendredi. Trains : d0 = dimanche … d6 = samedi.
 */
final class Rules
{
    public const VS_DAYS = 5;
    public const RANKS = ['R1', 'R2', 'R3', 'R4', 'R5', 'EX'];

    /* ---------------- nombres (§5.2) ---------------- */

    /** Valeur telle quelle : « 50000 », « 50k », « 7.200.000 », « 7,2M ». */
    public static function parseNum($s): int
    {
        if ($s === null) return 0;
        $s = preg_replace('/\s/u', '', trim((string)$s));
        $s = str_replace(',', '.', $s);
        if ($s === '') return 0;
        if (!preg_match('/^(-?[\d.]+)([kKmMgGbB]?)$/', $s, $m)) {
            $d = preg_replace('/[^\d]/', '', $s);
            return $d !== '' ? (int)$d : 0;
        }
        $v = (float)$m[1];
        if (substr_count($m[1], '.') > 1) $v = (float)str_replace('.', '', $m[1]);
        $mul = ['k' => 1e3, 'K' => 1e3, 'm' => 1e6, 'M' => 1e6, 'g' => 1e9, 'G' => 1e9, 'b' => 1e9, 'B' => 1e9][$m[2]] ?? 1;
        return (int)round($v * $mul);
    }

    /** Scores VS et puissance : un nombre seul < 1000 est lu en millions (« 7,2 » = 7 200 000). */
    public static function parseBig($s): int
    {
        $x = trim((string)($s ?? ''));
        $pos = strpos($x, ',');
        if ($pos !== false) $x = substr_replace($x, '.', $pos, 1);
        if (preg_match('/^\d+(\.\d+)?$/', $x) && (float)$x < 1000) return (int)round((float)$x * 1e6);
        return self::parseNum($s);
    }

    /**
     * Dégâts / résultats (Rampage Boss, livre d'alliance) : 850M, 5.08B, 5,08B, 1,2G, 1.2T, 3 Md, 4 500 000 000.
     * Virgule ou point décimal ; suffixes K, M, B ou G (milliard, aussi « Md », « Mrd »), T.
     * Un nombre à virgule SANS unité (« 12,5 ») est ambigu : refusé (null), comme tout texte illisible.
     */
    public static function parseDamage($s): ?int
    {
        $x = preg_replace('/[\s\x{00A0}\x{202F}\']/u', '', trim((string)($s ?? '')));
        if ($x === '') return null;
        $x = (string)preg_replace('/(mds?|mrds?)$/i', 'B', $x);
        if (preg_match('/^\d+$/', $x)) return (int)$x;                                   // 4500000000
        if (preg_match('/^\d{1,3}([.,])\d{3}(\1\d{3})*$/', $x)) return (int)preg_replace('/\D/', '', $x);   // 4.500.000.000 / 4,500,000,000
        if (!preg_match('/^(\d+(?:[.,]\d+)?)([kKmMgGbBtT])$/', $x, $m)) return null;
        $mul = ['k' => 1e3, 'm' => 1e6, 'g' => 1e9, 'b' => 1e9, 't' => 1e12][strtolower($m[2])];
        return (int)round((float)str_replace(',', '.', $m[1]) * $mul);
    }

    /**
     * Semaine de Rampage Boss : celle qui commence par le dimanche de référence, puis une semaine sur deux.
     * $anchor = AAAA-MM-JJ (un dimanche) ; vide = aucune.
     */
    public static function isRampageWeek(string $wk, string $anchor): bool
    {
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $anchor) || !self::isValidWeek($wk)) return false;
        $aw = self::weekKey(new DateTimeImmutable($anchor, self::utc()));
        $days = (int)round((self::mondayOf($wk)->getTimestamp() - self::mondayOf($aw)->getTimestamp()) / 86400);
        return $days % 14 === 0;
    }

    /* ---------------- semaines (§5.1) ---------------- */

    private static function utc(): DateTimeZone { return new DateTimeZone('UTC'); }

    public static function isoWeek(DateTimeInterface $d): string
    {
        return $d->format('o') . '-W' . $d->format('W');
    }

    /**
     * Clôture du vote d'un Desert Storm : le jour $day (0 = dimanche … 6 = samedi) à $time,
     * dans la semaine de l'alliance (dimanche → samedi) qui contient l'événement ; jamais après le début du jour de l'événement.
     */
    public static function dsVoteClose(string $evDate, int $day, string $time, DateTimeZone $tz): DateTimeImmutable
    {
        $ev = new DateTimeImmutable($evDate . ' 00:00', $tz);
        $sunday = $ev->modify('-' . (int)$ev->format('w') . ' days');
        [$h, $m] = array_map('intval', explode(':', preg_match('/^\d{1,2}:\d{2}$/', $time) ? $time : '20:00'));
        $close = $sunday->modify('+' . max(0, min(6, $day)) . ' days')->setTime($h, $m);
        return $close > $ev ? $ev : $close;
    }

    /**
     * Semaine dont une mesure de dons remplit les objectifs : du lundi au samedi, la semaine en cours ;
     * le dimanche (jour de collecte), la semaine qui vient de finir.
     */
    public static function donWeek(DateTimeInterface $d): string
    {
        $x = DateTimeImmutable::createFromInterface($d);
        return $x->format('w') === '0' ? self::isoWeek($x->modify('-1 day')) : self::weekKey($x);
    }

    /** Clé de semaine d'une date : un dimanche appartient à la semaine ISO suivante. */
    public static function weekKey(DateTimeInterface $d): string
    {
        $x = DateTimeImmutable::createFromInterface($d);
        if ($x->format('w') === '0') $x = $x->modify('+1 day');
        return self::isoWeek($x);
    }

    public static function isValidWeek(string $wk): bool
    {
        if (!preg_match('/^(\d{4})-W(\d{2})$/', $wk, $m)) return false;
        $w = (int)$m[2];
        return $w >= 1 && $w <= 53 && self::isoWeek(self::mondayOf($wk)) === $wk;
    }

    public static function mondayOf(string $wk): DateTimeImmutable
    {
        [$y, $w] = array_map('intval', explode('-W', $wk));
        return (new DateTimeImmutable('now', self::utc()))->setISODate($y, $w, 1)->setTime(0, 0);
    }

    public static function weekShift(string $wk, int $n): string
    {
        return self::isoWeek(self::mondayOf($wk)->modify(($n >= 0 ? '+' : '') . (7 * $n) . ' days'));
    }

    /** Date du jour i de la semaine d'alliance (0 = dimanche … 6 = samedi). */
    public static function tDate(string $wk, int $i): DateTimeImmutable
    {
        return self::mondayOf($wk)->modify(($i - 1 >= 0 ? '+' : '') . ($i - 1) . ' days');
    }

    /* ---------------- accès aux données ---------------- */

    public static function isActive(?array $m): bool
    {
        return $m !== null && ($m['active'] ?? true) !== false && ($m['rank'] ?? 'R1') !== 'EX';
    }

    /** Membres actifs triés par pseudo (insensible à la casse). */
    public static function activeMembers(array $data): array
    {
        $out = [];
        foreach ($data['members'] ?? [] as $id => $m) if (self::isActive($m)) $out[(string)$id] = $m;
        uksort($out, fn($a, $b) => strcmp(self::sortKey($out[$a]['name'] ?? ''), self::sortKey($out[$b]['name'] ?? '')) ?: strcmp((string)$a, (string)$b));
        return $out;
    }

    public static function sortKey(string $s): string
    {
        $s = mb_strtolower($s, 'UTF-8');
        $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s);
        return ($t !== false && $t !== '') ? $t : $s;
    }

    private static function week(array $data, string $wk): array { return $data['weeks'][$wk] ?? []; }

    public static function vsHas(array $data, string $wk, string $mid, int $i): bool
    {
        $v = self::week($data, $wk)['vs'][$mid]['d' . ($i + 1)] ?? null;
        return $v !== null && $v !== '';
    }

    public static function vsDay(array $data, string $wk, string $mid, int $i): int
    {
        return (int)(self::week($data, $wk)['vs'][$mid]['d' . ($i + 1)] ?? 0);
    }

    public static function vsTotals(array $data, string $wk): array
    {
        $out = [];
        foreach (self::week($data, $wk)['vs'] ?? [] as $mid => $row) {
            if (!$row) continue;
            $s = 0;
            for ($i = 1; $i <= self::VS_DAYS; $i++) $s += (int)($row['d' . $i] ?? 0);
            $out[(string)$mid] = $s;
        }
        return $out;
    }

    /** Classement par total VS brut (lundi → vendredi), membres existants avec un total > 0. */
    public static function ranking(array $data, string $wk): array
    {
        $tot = array_filter(self::vsTotals($data, $wk), fn($v, $id) => $v > 0 && isset($data['members'][$id]), ARRAY_FILTER_USE_BOTH);
        $ids = array_keys($tot);
        usort($ids, fn($a, $b) => $tot[$b] <=> $tot[$a]);
        $out = [];
        foreach ($ids as $i => $id) $out[] = ['id' => (string)$id, 'total' => $tot[$id], 'rank' => $i + 1];
        return $out;
    }

    /**
     * Modes VS définis par l'alliance (Règles) : [id => ['name', 'max']] — chacun = une limite haute par jour.
     * Sans liste enregistrée, l'ancienne limite unique (vsMax) donne le mode « eco ».
     */
    public static function vsModes(array $settings): array
    {
        $out = [];
        if (isset($settings['vsModes']) && is_array($settings['vsModes'])) {
            foreach ($settings['vsModes'] as $m) if (is_array($m) && ($m['id'] ?? '') !== '')
                $out[(string)$m['id']] = ['name' => (string)($m['name'] ?? ''), 'max' => (int)($m['max'] ?? 0)];
        } elseif ((int)($settings['vsMax'] ?? 0) > 0) $out['eco'] = ['name' => '', 'max' => (int)$settings['vsMax']];
        return $out;
    }

    /** Règles des objectifs ; $w = données de la semaine (mode VS choisi pour la semaine : normal ou un mode défini). */
    public static function rules(array $settings, array $w = []): array
    {
        $n = function ($v, $d) { return (is_numeric($v) && $v !== '') ? (int)round((float)$v) : $d; };
        return [
            'min' => $n($settings['vsMin'] ?? null, 0), 'dT' => $n($settings['donMin'] ?? null, 0),
            'vsReq' => $n($settings['vsReq'] ?? null, 90), 'donReq' => $n($settings['donReq'] ?? null, 90),
            'vsFloor' => $n($settings['vsFloor'] ?? null, 70), 'donFloor' => $n($settings['donFloor'] ?? null, 50),
            // mode : choisi chaque semaine parmi les modes définis dans les Règles (chacun = une limite haute) ; mode inconnu = normal
            'eco' => isset(self::vsModes($settings)[$w['vsMode'] ?? '']),
            'max' => ((int)($w['vsMax'] ?? 0)) > 0 ? (int)$w['vsMax'] : (self::vsModes($settings)[$w['vsMode'] ?? '']['max'] ?? 0),
        ];
    }

    /** Mode économie actif : choisi, avec une limite haute ≥ limite basse > 0. */
    public static function ecoOn(array $R): bool
    {
        return !empty($R['eco']) && $R['min'] > 0 && $R['max'] >= $R['min'];
    }

    /**
     * Atteinte d'un jour VS (0 à 1). Normal : plafonnée à la limite basse.
     * Économie : au-delà de la limite haute, le dépassement est retiré, en part de la limite basse
     * (basse 10M, haute 20M, 22M → 2M de trop = 20 % → 0,8).
     */
    public static function vsDayRatio(int $v, array $R): float
    {
        if ($R['min'] <= 0) return 0.0;
        if (self::ecoOn($R) && $v > $R['max']) return max(0.0, 1 - ($v - $R['max']) / $R['min']);
        return min($v, $R['min']) / $R['min'];
    }

    /* ---------------- « Sous les objectifs » (§5.3) ---------------- */

    /**
     * @param bool $partial true = jours saisis uniquement (vue d'ensemble, projections) ;
     *                      false = évaluation finale (5 jours dès qu'un jour est saisi).
     */
    public static function assess(array $data, string $wk, bool $partial): array
    {
        $R = self::rules($data['settings'] ?? [], self::week($data, $wk));
        $act = self::activeMembers($data);
        $don = self::week($data, $wk)['don'] ?? [];

        $entered = [];
        for ($i = 0; $i < self::VS_DAYS; $i++) {
            foreach ($act as $id => $_) if (self::vsHas($data, $wk, (string)$id, $i)) { $entered[] = $i; break; }
        }
        $days = $partial ? $entered : ($entered ? range(0, self::VS_DAYS - 1) : []);
        // jours exclus des objectifs pour cette semaine (décision R4/R5 dans Résultats) : ignorés partout
        $excl = (array)(self::week($data, $wk)['vsExcl'] ?? []);
        $days = array_values(array_filter($days, fn($i) => !in_array('d' . ($i + 1), $excl, true)));
        $vsOn = $days && $R['min'] > 0;
        // dons exclus des objectifs de la semaine (Résultats) : critère ignoré
        $donOn = $R['dT'] > 0 && count(array_filter($don, fn($v) => (float)$v > 0)) > 0 && !in_array('don', (array)(self::week($data, $wk)['vsExcl'] ?? []), true);
        $req = ($vsOn ? $R['vsReq'] : 0) + ($donOn ? $R['donReq'] : 0);

        $out = ['days' => $days, 'vsOn' => $vsOn, 'donOn' => $donOn, 'req' => $req, 'active' => $vsOn || $donOn,
                'rows' => [], 'banned' => [], 'info' => []];
        if (!$out['active']) return $out;

        foreach ($act as $id => $m) {
            $id = (string)$id;
            $vp = null; $dp = null; $score = 0; $floor = []; $noVs = false;
            if ($vsOn) {
                // % VS = moyenne des SEULES cases remplies du membre (un 0 saisi est un résultat, une case vide n'en est pas un)
                $mine = array_values(array_filter($days, fn($i) => self::vsHas($data, $wk, $id, $i)));
                if (!$mine) {
                    // aucun résultat VS : ignoré dans la projection ; au bilan final, non éligible (pas de passe-droit pour un absent)
                    if ($partial) { $out['info'][$id] = ['vp' => null, 'dp' => null, 'score' => 0, 'below' => false, 'floor' => [], 'noData' => true]; continue; }
                    $noVs = true; $vp = 0; $floor[] = 'vs';
                } else {
                    $sc = 0.0;
                    foreach ($mine as $i) $sc += self::vsDayRatio(self::vsDay($data, $wk, $id, $i), $R);
                    $vp = (int)floor($sc / count($mine) * 100 + 1e-9);
                    $score += min($vp, 100);
                    if ($vp < $R['vsFloor']) $floor[] = 'vs';
                }
            }
            if ($donOn) {
                $dp = (int)floor(((float)($don[$id] ?? 0)) / $R['dT'] * 100 + 1e-9);
                $score += min($dp, 100);
                if ($dp < $R['donFloor']) $floor[] = 'don';
            }
            $below = $score < $req || $floor;
            $out['info'][$id] = ['vp' => $vp, 'dp' => $dp, 'score' => $score, 'below' => (bool)$below, 'floor' => $floor, 'noVs' => $noVs];
            if ($below) {
                $out['rows'][] = ['id' => $id, 'vp' => $vp, 'dp' => $dp, 'score' => $score, 'floor' => $floor, 'noVs' => $noVs];
                $out['banned'][$id] = true;
            }
        }
        usort($out['rows'], fn($a, $b) => $a['score'] <=> $b['score']);
        return $out;
    }

    /** Exclus de conducteur/VIP pour la semaine wk = évaluation finale de wk-1. */
    public static function eligibility(array $data, string $wk): array
    {
        return self::assess($data, self::weekShift($wk, -1), false);
    }

    /** Nombre de fois conducteur / VIP sur les n semaines précédant « upto ». */
    public static function conductorCount(array $data, string $mid, string $upto, int $n = 8): array
    {
        $c = 0; $v = 0; $wk = $upto;
        for ($i = 0; $i < $n; $i++) {
            $wk = self::weekShift($wk, -1);
            foreach (self::week($data, $wk)['train'] ?? [] as $d) {
                if (($d['conductor'] ?? '') === $mid) $c++;
                if (($d['vip'] ?? '') === $mid) $v++;
            }
        }
        return ['c' => $c, 'v' => $v];
    }

    /* ---------------- Trains et VIP (§5.4) ---------------- */

    /**
     * Planning de la semaine wk à partir du VS de wk-1.
     * @param array|null $banned ensemble [id=>true] d'exclus ; null = règle officielle (évaluation finale de wk-1)
     */
    public static function planTrain(array $data, string $wk, ?array $banned = null): array
    {
        $prev = self::weekShift($wk, -1);
        $el = self::eligibility($data, $wk);
        $ban = $banned ?? $el['banned'];
        $rk = array_values(array_filter(self::ranking($data, $prev),
            fn($r) => self::isActive($data['members'][$r['id']] ?? null) && !isset($ban[$r['id']])));

        $avoid = [];
        if (!empty($data['settings']['avoidRepeat'])) {
            foreach (self::week($data, $prev)['train'] ?? [] as $d) if (!empty($d['conductor'])) $avoid[$d['conductor']] = true;
        }
        $cond = [];
        foreach ($rk as $r) { if (count($cond) >= 7) break; if (!isset($avoid[$r['id']])) $cond[] = $r['id']; }
        foreach ($rk as $r) { if (count($cond) >= 7) break; if (!in_array($r['id'], $cond, true)) $cond[] = $r['id']; }

        $vip = [];
        if (($data['settings']['vipMode'] ?? 'next7') === 'next7') {
            foreach ($rk as $r) { if (count($vip) >= 7) break; if (!in_array($r['id'], $cond, true)) $vip[] = $r['id']; }
        } else {
            $tot = self::vsTotals($data, $prev);
            $cands = [];
            foreach (self::activeMembers($data) as $id => $_) {
                $id = (string)$id;
                if (in_array($id, $cond, true) || isset($ban[$id])) continue;
                $cands[] = ['id' => $id, 'v' => self::conductorCount($data, $id, $wk)['v'], 't' => $tot[$id] ?? 0];
            }
            usort($cands, fn($a, $b) => ($a['v'] <=> $b['v']) ?: ($b['t'] <=> $a['t']));
            $vip = array_map(fn($x) => $x['id'], array_slice($cands, 0, 7));
        }
        return ['cond' => $cond, 'vip' => $vip, 'rk' => $rk, 'ban' => $ban, 'el' => $el];
    }

    /** Le VS d'une semaine est-il complet (5 jours saisis par au moins un membre) ? */
    public static function vsComplete(array $data, string $wk): bool
    {
        return count(self::assess($data, $wk, true)['days']) === self::VS_DAYS;
    }

    /* ---------------- Desert Storm (§5.5) ---------------- */

    /**
     * Répartition automatique.
     * @param array $cands liste de ['mid','pref'('A'|'B'|'AB'),'power'] (inscriptions validées, membres actifs)
     * @return array [mid => ['team','role']]
     */
    /** @param array $cands liste de ['mid','pref' (A|B|AB),'power','role' ('main'|'sub'|'' = rôle souhaité)] */
    public static function dispatch(array $cands, int $dsMain, int $dsSubs): array
    {
        usort($cands, fn($a, $b) => $b['power'] <=> $a['power']);
        $cap = $dsMain + $dsSubs;
        $T = ['A' => [], 'B' => []]; $pw = ['A' => 0, 'B' => 0];
        $add = function ($x, $k) use (&$T, &$pw) { $T[$k][] = $x; $pw[$k] += $x['power']; };
        foreach ($cands as $x) if ($x['pref'] !== 'AB' && count($T[$x['pref']]) < $cap) $add($x, $x['pref']);
        foreach ($cands as $x) {
            if ($x['pref'] !== 'AB') continue;
            $a = count($T['A']); $b = count($T['B']);
            $best = $a >= $cap ? 'B' : ($b >= $cap ? 'A' : ($a !== $b ? ($a < $b ? 'A' : 'B') : ($pw['A'] <= $pw['B'] ? 'A' : 'B')));
            if (count($T[$best]) < $cap) $add($x, $best);
        }
        // Rôle dans l'équipe : les places de titulaire vont d'abord à ceux qui ne demandent pas à être remplaçants
        // (par puissance) ; un volontaire « remplaçant » ne passe titulaire que s'il manque du monde.
        $out = [];
        foreach (['A', 'B'] as $k) {
            usort($T[$k], fn($a, $b) => (($a['role'] ?? '') === 'sub') <=> (($b['role'] ?? '') === 'sub') ?: $b['power'] <=> $a['power']);
            foreach ($T[$k] as $i => $x) $out[$x['mid']] = ['team' => $k, 'role' => $i < $dsMain ? 'main' : 'sub'];
        }
        return $out;
    }

    /**
     * Placement des titulaires sur les bâtiments : on déplie les postes selon leur capacité.
     * @param array $mains liste de ['mid','power'] d'UNE équipe
     * @return array [mid => zone]
     */
    public static function zones(array $mains, array $buildings): array
    {
        usort($mains, fn($a, $b) => $b['power'] <=> $a['power']);
        $slots = [];
        foreach ($buildings as $b) for ($i = 0; $i < max(0, (int)($b['c'] ?? 0)); $i++) $slots[] = (string)$b['n'];
        $out = [];
        foreach ($mains as $i => $x) $out[$x['mid']] = $slots[$i] ?? '';
        return $out;
    }

    /* ---------------- import par collage (§6.1) ---------------- */

    /** « 1. Pseudo 9.8M » ou « Pseudo<TAB>9 800 000 » → [['name','val']] */
    public static function parseLines(string $txt, bool $raw): array
    {
        $out = [];
        foreach (preg_split('/\r?\n/', $txt) as $line) {
            $line = trim($line);
            if ($line === '') continue;
            $line = preg_replace('/^#?\d+\s*[.)\-–]\s*/u', '', $line);
            if (str_contains($line, "\t")) {
                $p = array_values(array_filter(explode("\t", $line), fn($x) => $x !== ''));
                $name = $p[0] ?? ''; $val = implode('', array_slice($p, 1));
            } else {
                if (!preg_match('/^(.*?)[\s:;]+(\d[\d\s.,]*[kKmMgGbB]?)$/u', $line, $m)) continue;
                $name = $m[1]; $val = $m[2];
            }
            $name = trim($name);
            if ($name === '') continue;
            $out[] = ['name' => $name, 'val' => $raw ? self::parseNum($val) : self::parseBig($val)];
        }
        return $out;
    }

    /**
     * Ligne de photo : pseudo, rang, niveau de QG (facultatif), puissance.
     *  - avec séparateurs (tabulation ; |) : « Pseudo ; R4 ; 30 ; 123 456 789 » — à 3 champs : « Pseudo ; R4 ; 123 456 789 » (sans QG)
     *  - avec espaces : « Pseudo R4 30 98,5M » ou « Pseudo R4 30 123456789 » (puissance d'un seul bloc),
     *    « Pseudo R4 QG30 123 456 789 » (QG ou HQ devant le niveau, obligatoire si la puissance contient des espaces),
     *    ou sans QG : « Pseudo R4 123 456 789 ».
     * Numérotation de tête (« 1. ») ignorée. Puissance : comme le VS (« 123,4 » = 123,4 millions).
     * @return array{name:string,rank:string,power:int,hq:int,why:string} why = '' (valide), 'format', 'rank', 'power' ou 'hq' ; hq 0 = non indiqué
     */
    public static function parsePhotoLine(string $line): array
    {
        $line = trim((string)preg_replace('/[\x{00A0}\x{202F}]/u', ' ', (string)preg_replace('/^#?\d+\s*[.)\-–]\s+/u', '', trim($line))));
        $p = array_values(array_filter(array_map('trim', preg_split('/\s*[\t;|]\s*/u', $line)), fn($x) => $x !== ''));
        if (count($p) >= 4) $p = [$p[0], $p[1], $p[3], $p[2]];          // pseudo, rang, QG, puissance → [pseudo, rang, puissance, QG]
        elseif (count($p) < 3) {
            $rk = '(R\s?[1-5]|[1-5])';
            if (preg_match('/^(.+?)\s+' . $rk . '\s+(?:QG|HQ)\s?(\d+)\s+(\d[\d\s.,]*[kKmMgGbB]?)$/iu', $line, $m)
                || preg_match('/^(.+?)\s+' . $rk . '\s+(\d{1,2})\s+(\d[\d.,]*[kKmMgGbB]?)$/u', $line, $m)) $p = [$m[1], $m[2], $m[4], $m[3]];
            elseif (preg_match('/^(.+?)\s+' . $rk . '\s+(\d[\d\s.,]*[kKmMgGbB]?)$/u', $line, $m)) $p = array_slice($m, 1);
            else return ['name' => mb_substr($line, 0, 100), 'rank' => '', 'power' => 0, 'hq' => 0, 'why' => 'format'];
        }
        $name = mb_substr(trim($p[0]), 0, 100);
        $r = strtoupper((string)preg_replace('/\s/', '', $p[1]));
        if (preg_match('/^[1-5]$/', $r)) $r = 'R' . $r;
        $power = self::parseBig($p[2]);
        $hqRaw = trim((string)preg_replace('/^(QG|HQ)\s*/i', '', (string)($p[3] ?? '')));
        $hq = preg_match('/^\d{1,2}$/', $hqRaw) ? (int)$hqRaw : 0;
        $why = $name === '' ? 'format' : (!preg_match('/^R[1-5]$/', $r) ? 'rank' : ($power <= 0 ? 'power'
            : ($hqRaw !== '' && ($hq < 1 || $hq > 99) ? 'hq' : '')));
        return ['name' => $name, 'rank' => preg_match('/^R[1-5]$/', $r) ? $r : '', 'power' => $power, 'hq' => $why === 'hq' ? 0 : $hq, 'why' => $why];
    }

    /** Recherche d'un membre par pseudo exact (insensible à la casse, préfixe [TAG] ignoré). */
    public static function findMember(array $members, string $name): ?string
    {
        $n = mb_strtolower(preg_replace('/^\[.*?\]\s*/u', '', trim($name)), 'UTF-8');
        foreach ($members as $id => $m) if (mb_strtolower((string)($m['name'] ?? ''), 'UTF-8') === $n) return (string)$id;
        return null;
    }
}
