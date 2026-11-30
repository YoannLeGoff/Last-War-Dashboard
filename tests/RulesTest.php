<?php
declare(strict_types=1);

/* ---------- aides ---------- */

const M = 7200000;

function settings(array $o = []): array
{
    return $o + ['vsMin' => M, 'donMin' => 50000, 'vsReq' => 90, 'donReq' => 90, 'vsFloor' => 70, 'donFloor' => 50, 'vipMode' => 'next7', 'avoidRepeat' => true];
}

/** Données à un seul membre testé « x » (+ un témoin « y » qui garde les critères actifs). */
function one(array $vs, ?int $don, string $wk = '2026-W47'): array
{
    $row = [];
    foreach ($vs as $i => $v) if ($v !== null) $row['d' . ($i + 1)] = $v;
    $w = ['vs' => ['x' => $row], 'don' => []];
    if ($don !== null) $w['don']['x'] = $don;
    return ['settings' => settings(), 'members' => ['x' => ['name' => 'X', 'rank' => 'R1', 'active' => true]], 'weeks' => [$wk => $w]];
}

/* ---------- §5.2 nombres ---------- */

function test_parse_numbers(): void
{
    T::eq(7200000, Rules::parseBig('7.2M'));
    T::eq(7200000, Rules::parseBig('7,2M'));
    T::eq(850000, Rules::parseBig('850k'));
    T::eq(7200000, Rules::parseBig('7 200 000'));
    T::eq(7200000, Rules::parseBig('7.200.000'));
    T::eq(7200000, Rules::parseBig('7,2'), 'nombre seul < 1000 = millions');
    T::eq(120000000, Rules::parseBig('120'), 'puissance 120 = 120M');
    T::eq(50000, Rules::parseNum('50000'));
    T::eq(50000, Rules::parseNum('50k'));
    T::eq(500, Rules::parseNum('500'), 'dons : valeur telle quelle');
    T::eq(0, Rules::parseNum(''));
}

/* ---------- §5.1 semaine ---------- */

function test_weeks(): void
{
    $d = fn($s) => new DateTimeImmutable($s, new DateTimeZone('UTC'));
    T::eq('2026-W47', Rules::weekKey($d('2026-11-15')), 'dimanche 15/11 → semaine suivante');
    T::eq('2026-W47', Rules::weekKey($d('2026-11-21')), 'samedi 21/11');
    T::eq('2026-W48', Rules::weekKey($d('2026-11-22')), 'dimanche 22/11');
    T::eq('2026-11-15', Rules::tDate('2026-W47', 0)->format('Y-m-d'), 'dimanche');
    T::eq('2026-11-21', Rules::tDate('2026-W47', 6)->format('Y-m-d'), 'samedi');
    T::eq('2026-W48', Rules::weekShift('2026-W47', 1));
    T::eq('2026-W46', Rules::weekShift('2026-W47', -1));
    T::eq('2027-W01', Rules::weekShift('2026-W53', 1), '2026 a 53 semaines ISO');
    T::eq('2026-W53', Rules::weekShift('2027-W01', -1));
    T::ok(Rules::isValidWeek('2026-W53'));
    T::ok(!Rules::isValidWeek('2027-W53'));
    T::ok(!Rules::isValidWeek('2026-47'));
}

/* ---------- §5.3 cas obligatoires ---------- */

function verdict(array $data, bool $partial = false): array
{
    $a = Rules::assess($data, '2026-W47', $partial);
    $i = $a['info']['x'];
    return [$i['below'] ? 'SOUS' : 'OK', $i['score'], $a['req']];
}

function test_required_cases(): void
{
    T::eq(['OK', 200, 180], verdict(one([M, M, M, M, M], 50000)), '7,2M×5 + 50K');
    T::eq(['OK', 180, 180], verdict(one([M, M, M, M, M], 40000)), '7,2M×5 + 40K');
    T::eq(['OK', 190, 180], verdict(one([6500000, 6500000, 6500000, 6500000, 6500000], 50000)), '6,5M×5 + 50K → 90 + 100');
    T::eq(['SOUS', 140, 180], verdict(one([M, M, M, M, M], 20000)), 'plancher dons');
    $a = Rules::assess(one([14400000, 0, 14400000, 0, 14400000], null), '2026-W47', false);
    T::eq(60, $a['info']['x']['vp'], 'VS 60 %');
    T::eq(true, $a['info']['x']['below'], '14,4/0/14,4/0/14,4 sans dons → SOUS');
    T::eq(false, $a['donOn'], 'aucun don saisi → critère ignoré');
    T::eq(['OK', 100, 90], verdict(one([9000000, null, null, null, null], null), true), 'partiel : lundi seul 9M');
    // règle de l'alliance (remplace le §5.3 initial) : seules les cases remplies comptent, un 0 saisi compte
    T::eq(['OK', 100, 90], verdict(one([9000000, null, null, null, null], null), false), 'final : seule la case remplie compte (lundi 9M)');
    T::eq(['SOUS', 20, 90], verdict(one([9000000, 0, 0, 0, 0], null), false), 'final : quatre 0 saisis comptent');
}

function test_cap_and_floor(): void
{
    // plafond par jour : 14,4M puis 0 = 50 % sur deux jours
    $data = one([14400000, 0, null, null, null], null);
    T::eq(50, Rules::assess($data, '2026-W47', true)['info']['x']['vp']);
    // plancher VS 70 % : VS 65 % + dons 100 % = 165 < 180 et plancher → SOUS avec ⚠ vs
    $data = one(array_fill(0, 5, (int)(M * 0.65)), 50000);
    T::eq(['vs'], Rules::assess($data, '2026-W47', false)['info']['x']['floor']);
}

function test_inactive_and_ex_ignored(): void
{
    $data = one([0, 0, 0, 0, 0], null);
    $data['members']['ex'] = ['name' => 'Ex', 'rank' => 'EX', 'active' => true];
    $data['members']['off'] = ['name' => 'Off', 'rank' => 'R1', 'active' => false];
    $a = Rules::assess($data, '2026-W47', false);
    T::ok(!isset($a['info']['ex']) && !isset($a['info']['off']), 'EX et inactifs non évalués');
}

/* ---------- §5.4 trains ---------- */

function trainsData(): array
{
    $members = []; $vs = [];
    for ($i = 1; $i <= 20; $i++) {
        $id = sprintf('m%02d', $i);
        $members[$id] = ['name' => "P$i", 'rank' => 'R1', 'active' => true];
        $v = (30 - $i) * 1000000; // m01 le plus fort
        $vs[$id] = ['d1' => $v, 'd2' => $v, 'd3' => $v, 'd4' => $v, 'd5' => $v];
    }
    $vs['m02'] = ['d1' => 50000000, 'd2' => 0, 'd3' => 0, 'd4' => 0, 'd5' => 0]; // gros total mais 20 % → exclu
    return ['settings' => settings(['donMin' => 0]), 'members' => $members, 'weeks' => ['2026-W47' => ['vs' => $vs]]];
}

function test_plan_train_next7(): void
{
    $p = Rules::planTrain(trainsData(), '2026-W48');
    T::ok(isset($p['ban']['m02']), 'm02 exclu (VS 20 %)');
    T::eq(['m01', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08'], $p['cond']);
    T::eq(['m09', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15'], $p['vip']);
}

function test_plan_train_avoid_repeat(): void
{
    $d = trainsData();
    $d['weeks']['2026-W47']['train'] = ['d0' => ['conductor' => 'm01', 'vip' => ''], 'd1' => ['conductor' => 'm03', 'vip' => '']];
    $p = Rules::planTrain($d, '2026-W48');
    T::eq(['m04', 'm05', 'm06', 'm07', 'm08', 'm09', 'm10'], $p['cond'], 'conducteurs de S-1 sautés');
    $d['settings']['avoidRepeat'] = false;
    T::eq('m01', Rules::planTrain($d, '2026-W48')['cond'][0]);
}

function test_plan_train_rotation(): void
{
    $d = trainsData();
    $d['settings']['vipMode'] = 'rotation';
    // m09 et m10 ont déjà été VIP récemment → ils passent après
    $d['weeks']['2026-W46']['train'] = ['d0' => ['conductor' => '', 'vip' => 'm09'], 'd1' => ['conductor' => '', 'vip' => 'm10']];
    $p = Rules::planTrain($d, '2026-W48');
    T::eq(['m11', 'm12', 'm13', 'm14', 'm15', 'm16', 'm17'], $p['vip']);
    T::ok(!in_array('m02', $p['vip'], true), 'exclu jamais VIP');
}

/* ---------- §5.5 Desert Storm ---------- */

function test_ds_dispatch(): void
{
    $c = [
        ['mid' => 'a1', 'pref' => 'A', 'power' => 100], ['mid' => 'a2', 'pref' => 'A', 'power' => 90],
        ['mid' => 'b1', 'pref' => 'B', 'power' => 80],
        ['mid' => 'x1', 'pref' => 'AB', 'power' => 70], ['mid' => 'x2', 'pref' => 'AB', 'power' => 60],
        ['mid' => 'x3', 'pref' => 'AB', 'power' => 50],
    ];
    $r = Rules::dispatch($c, 2, 1);
    T::eq('A', $r['a1']['team']); T::eq('B', $r['b1']['team']);
    T::eq('B', $r['x1']['team'], 'AB → équipe la moins remplie');
    T::eq('B', $r['x2']['team'], 'égalité 2-2 → la moins puissante (B: 150 < A: 190)');
    T::eq('A', $r['x3']['team'], 'B pleine (cap 3) → A');
    T::eq('sub', $r['x3']['role'], '3e de A → remplaçant');
    T::eq('main', $r['a1']['role']);
}

function test_ds_dispatch_role(): void
{
    // 2 titulaires + 2 remplaçants par équipe, tout le monde en A
    $c = [
        ['mid' => 'fort', 'pref' => 'A', 'power' => 100, 'role' => 'sub'],   // le plus fort mais demande à être remplaçant
        ['mid' => 'm1', 'pref' => 'A', 'power' => 80, 'role' => 'main'],
        ['mid' => 'm2', 'pref' => 'A', 'power' => 60, 'role' => ''],
        ['mid' => 'm3', 'pref' => 'A', 'power' => 50, 'role' => 'main'],
    ];
    $r = Rules::dispatch($c, 2, 2);
    T::eq('sub', $r['fort']['role'], 'un volontaire remplaçant reste remplaçant');
    T::eq('main', $r['m1']['role']); T::eq('main', $r['m2']['role'], 'sans préférence : titulaire avant un volontaire remplaçant');
    T::eq('sub', $r['m3']['role'], 'titulaires complets → remplaçant');
    // il manque des titulaires : le volontaire remplaçant complète
    $r = Rules::dispatch([['mid' => 's1', 'pref' => 'B', 'power' => 10, 'role' => 'sub'], ['mid' => 'm', 'pref' => 'B', 'power' => 5, 'role' => 'main']], 2, 2);
    T::eq('main', $r['s1']['role'], 'titulaires manquants → le remplaçant monte');
}

function test_don_week(): void
{
    $w = fn($d) => Rules::donWeek(new DateTimeImmutable($d, new DateTimeZone('UTC')));
    T::eq('2026-W47', $w('2026-11-21'), 'samedi → sa semaine');
    T::eq('2026-W47', $w('2026-11-22'), 'dimanche de collecte → la semaine qui vient de finir');
    T::eq('2026-W48', $w('2026-11-23'), 'lundi → nouvelle semaine');
    T::eq('2026-W48', $w('2026-11-29'), 'dimanche suivant → W48');
    T::eq('2026-W53', $w('2027-01-03'), 'dimanche 03/01/2027 → dernière semaine 2026 (53 semaines)');
}

function test_ds_vote_close(): void
{
    $tz = new DateTimeZone('Europe/Paris');
    T::eq('2026-11-25 20:00', Rules::dsVoteClose('2026-11-27', 3, '20:00', $tz)->format('Y-m-d H:i'), 'DS vendredi → mercredi 20:00');
    T::eq('2026-11-24 00:00', Rules::dsVoteClose('2026-11-24', 3, '20:00', $tz)->format('Y-m-d H:i'), 'DS mardi → avant le début du jour du DS');
    T::eq('2026-11-26 18:30', Rules::dsVoteClose('2026-11-28', 4, '18:30', $tz)->format('Y-m-d H:i'), 'réglage jeudi 18:30');
}

function test_vs_missing_days(): void
{
    // une case vide ne compte pas, un 0 saisi compte (le % porte sur les cases remplies du membre)
    $data = ['settings' => ['vsMin' => 7200000, 'donMin' => 0, 'vsReq' => 90, 'vsFloor' => 70],
        'members' => ['a' => ['name' => 'A', 'rank' => 'R1', 'active' => true], 'b' => ['name' => 'B', 'rank' => 'R1', 'active' => true],
                      'c' => ['name' => 'C', 'rank' => 'R1', 'active' => true]],
        'weeks' => ['2026-W48' => ['vs' => [
            'a' => ['d1' => 7200000, 'd3' => 7200000, 'd5' => 7200000],             // 3 cases remplies, toutes à l'objectif
            'b' => ['d1' => 7200000, 'd2' => 0, 'd3' => 7200000, 'd4' => 0, 'd5' => 7200000], // deux 0 saisis
        ]]]];
    $p = Rules::assess($data, '2026-W48', true);
    T::eq(100, $p['info']['a']['vp'], 'cases vides ignorées → 100 %');
    T::eq(60, $p['info']['b']['vp'], '0 saisi = résultat → 60 %');
    T::ok(!isset($p['banned']['c']) && !empty($p['info']['c']['noData']), 'projection : sans aucun résultat → ignoré, pas dans « sous les objectifs »');
    $f = Rules::assess($data, '2026-W48', false);
    T::eq(100, $f['info']['a']['vp'], 'bilan final : mêmes cases remplies');
    T::ok(isset($f['banned']['c']) && $f['info']['c']['noVs'], 'bilan final : aucun résultat VS → non éligible');
}

function test_rampage(): void
{
    T::eq(5080000000, Rules::parseDamage('5.08B')); T::eq(1200000000000, Rules::parseDamage('1,2T'));
    T::eq(850000000, Rules::parseDamage('850M')); T::eq(4500000000, Rules::parseDamage('4 500 000 000')); T::eq(null, Rules::parseDamage(''));
    T::ok(Rules::isRampageWeek('2026-W48', '2026-11-22'), 'dimanche 22/11 → semaine W48');
    T::ok(!Rules::isRampageWeek('2026-W49', '2026-11-22'), 'semaine suivante : non');
    T::ok(Rules::isRampageWeek('2026-W50', '2026-11-22') && Rules::isRampageWeek('2026-W46', '2026-11-22'), 'une semaine sur deux, avant comme après');
    T::ok(Rules::isRampageWeek('2027-W01', '2026-11-22') && !Rules::isRampageWeek('2027-W02', '2026-11-22'), 'passage d\'année (2026 a 53 semaines : W52 + 14 j = 2027-W01)');
    T::ok(!Rules::isRampageWeek('2026-W48', ''), 'désactivé si pas de date');
}

function test_parse_damage_eu(): void
{
    // virgule européenne, G = B, Md/Mds = milliard ; ce qui est ambigu ou illisible est refusé (null), jamais deviné
    T::eq(1500000000, Rules::parseDamage('1,5B')); T::eq(1500000000, Rules::parseDamage('1,5G')); T::eq(1500000000, Rules::parseDamage('1,5 Md'));
    T::eq(850300000, Rules::parseDamage('850,3M')); T::eq(5080000000, Rules::parseDamage('5,08 B'));
    T::eq(1234567890, Rules::parseDamage('1.234.567.890')); T::eq(1234567890, Rules::parseDamage('1,234,567,890')); T::eq(0, Rules::parseDamage('0'));
    T::eq(null, Rules::parseDamage('12,5')); T::eq(null, Rules::parseDamage('1.5.3B')); T::eq(null, Rules::parseDamage('abc'));
}

function test_ds_zones(): void
{
    $z = Rules::zones([['mid' => 'p', 'power' => 1], ['mid' => 'q', 'power' => 3], ['mid' => 'r', 'power' => 2]],
        [['n' => 'Arsenal', 'c' => 1], ['n' => 'Silo', 'c' => 0], ['n' => 'Hub', 'c' => 1]]);
    T::eq(['q' => 'Arsenal', 'r' => 'Hub', 'p' => ''], $z);
}

/* ---------- import par collage ---------- */

function test_parse_lines(): void
{
    $r = Rules::parseLines("1. DarkWolf 9.8M\n2) Lyra 8 450 000\nKraken\t7.1M\n\nbruit", false);
    T::eq([['name' => 'DarkWolf', 'val' => 9800000], ['name' => 'Lyra', 'val' => 8450000], ['name' => 'Kraken', 'val' => 7100000]], $r);
    T::eq('m1', Rules::findMember(['m1' => ['name' => 'Dark Wolf İı']], '[TAG] dark wolf İı'));
}

/* ---------- intégration : seed W47 vs CSV ---------- */

function test_seed_w47_matches_csv(): void
{
    $json = __DIR__ . '/../seed/lastwar-data-2026-W47.json';
    $csv = __DIR__ . '/../seed/vs-2026-W47.csv';
    if (!is_file($json) || !is_file($csv)) { echo "(seed absent : test d'intégration ignoré)\n"; return; }

    $db = new Db(['driver' => 'sqlite', 'path' => ':memory:']);
    $db->migrate(__DIR__ . '/../migrations');
    $store = new Store($db);
    $n = $store->importSeed(json_decode(file_get_contents($json), true));
    T::eq(100, $n['members']);
    $store->importSeed(json_decode(file_get_contents($json), true)); // idempotent
    T::eq(100, (int)$db->value('SELECT COUNT(*) FROM members'));

    $data = $store->data();
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(false, $a['donOn'], 'pas de dons dans le seed');

    $expected = [];
    $lines = file($csv, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    array_shift($lines);
    foreach ($lines as $l) {
        $c = str_getcsv($l, ';');
        $id = $c[0];
        $tot = (int)$c[8];
        T::eq($tot, Rules::vsTotals($data, '2026-W47')[$id] ?? 0, "total $id");
        // 5 jours remplis : valeur du CSV (ancien outil) ; sinon recalcul sur les seules cases remplies du CSV
        $cells = array_values(array_filter(array_slice($c, 3, 5), fn($x) => $x !== ''));
        $vp = count($cells) === 5 ? (int)$c[9]
            : (int)floor(array_sum(array_map(fn($x) => min((int)$x, 7200000) / 7200000, $cells)) / max(1, count($cells)) * 100 + 1e-9);
        T::eq($vp, $a['info'][$id]['vp'] ?? null, "% VS plafonné $id");
        if ($vp < 90) $expected[] = $id;
    }
    $got = array_keys($a['banned']);
    sort($expected); sort($got);
    T::eq($expected, $got, 'liste « sous 90 % » = CSV');
    echo '(W47 : ' . count($got) . " membres sous les objectifs)\n";

    // trains W47 du seed : d1 = lundi (conducteur du lundi = me4rekno)
    T::eq('me4rekno', $data['weeks']['2026-W47']['train']['d1']['conductor']);

    // validation W48 : respect des exclusions
    $p = Rules::planTrain($data, '2026-W48');
    T::eq(7, count($p['cond']));
    foreach (array_merge($p['cond'], $p['vip']) as $id) T::ok(!isset($a['banned'][$id]), "$id non exclu");
    T::eq([], array_intersect($p['cond'], array_column($data['weeks']['2026-W47']['train'], 'conductor')), 'avoidRepeat');
}

/* ---------- mode économie : limite haute par jour ---------- */

function test_eco_mode(): void
{
    // le mode est celui de la SEMAINE (choisi chaque semaine), plus un réglage global
    $modes = ['vsModes' => [['id' => 'eco', 'name' => 'Économie', 'max' => 20000000]]];
    $wEco = ['vsMode' => 'eco'];
    $R = Rules::rules(['vsMin' => 10000000] + $modes, $wEco);
    T::eq(0.8, round(Rules::vsDayRatio(22000000, $R), 6), 'basse 10M, haute 20M, 22M → 80 %');
    T::eq(1.0, Rules::vsDayRatio(20000000, $R), 'pile la limite haute → 100 %');
    T::eq(1.0, Rules::vsDayRatio(15000000, $R), 'entre les deux → 100 %');
    T::eq(0.5, Rules::vsDayRatio(5000000, $R), 'sous l\'objectif : inchangé');
    T::eq(0.0, Rules::vsDayRatio(35000000, $R), 'dépassement ≥ objectif → 0, jamais négatif');
    T::eq(1.0, Rules::vsDayRatio(22000000, Rules::rules(['vsMin' => 10000000], ['vsMode' => 'normal', 'vsMax' => 20000000])), 'semaine en mode normal : pas de pénalité');
    T::eq(1.0, Rules::vsDayRatio(22000000, Rules::rules(['vsMin' => 10000000, 'vsMode' => 'eco', 'vsMax' => 20000000])), 'un ancien réglage global n\'active plus rien');
    T::eq(1.0, Rules::vsDayRatio(22000000, Rules::rules(['vsMin' => 10000000], ['vsMode' => 'eco', 'vsMax' => 5000000])), 'limite haute < objectif → économie inactive');
    // plusieurs modes définis dans les Règles : chacun sa limite haute, même calcul
    $st = ['vsMin' => 10000000, 'vsModes' => [['id' => 'eco', 'name' => 'Économie', 'max' => 20000000], ['id' => 'm1', 'name' => 'Stricte', 'max' => 12000000]]];
    T::eq(0.8, round(Rules::vsDayRatio(22000000, Rules::rules($st, ['vsMode' => 'eco'])), 6), 'mode Économie (20M) : 22M → 80 %');
    T::eq(0.6, round(Rules::vsDayRatio(16000000, Rules::rules($st, ['vsMode' => 'm1'])), 6), 'mode Stricte (12M) : 16M → 4M de trop = 40 % → 60 %');
    T::eq(1.0, Rules::vsDayRatio(16000000, Rules::rules($st, ['vsMode' => 'disparu'])), 'mode supprimé → normal');
        // limite haute définie dans les Règles (alliance), mode activé pour la semaine
    T::eq(0.8, round(Rules::vsDayRatio(22000000, Rules::rules(['vsMin' => 10000000, 'vsMax' => 20000000], ['vsMode' => 'eco'])), 6), 'limite des Règles + semaine en économie → 80 %');
    T::eq(1.0, Rules::vsDayRatio(22000000, Rules::rules(['vsMin' => 10000000, 'vsMax' => 20000000], ['vsMode' => 'normal'])), 'limite des Règles + semaine normale → 100 %');
    // bilan : la semaine W47 en économie, la W48 en normal, mêmes scores (22M/jour)
    $data = one(array_fill(0, 5, 22000000), null);
    $data['settings'] = settings(['vsMin' => 10000000] + $modes);
    $data['weeks']['2026-W47'] += $wEco;
    $data['weeks']['2026-W48'] = $data['weeks']['2026-W47']; $data['weeks']['2026-W48']['vsMode'] = 'normal';
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(80, $a['info']['x']['vp'], 'W47 (économie) → 80 %');
    T::eq(true, $a['info']['x']['below']);
    T::eq(100, Rules::assess($data, '2026-W48', false)['info']['x']['vp'], 'W48 (normal) → 100 %');
}

/* ---------- jour exclu des objectifs de la semaine ---------- */

function test_day_excluded(): void
{
    // lundi 30M en « tentative de gagner » puis économie (limite 20M) : sans exclusion, lundi pénalise fortement
    $modes = ['vsModes' => [['id' => 'eco', 'name' => 'Économie', 'max' => 20000000]]];
    $data = one([30000000, 10000000, 10000000, 10000000, 10000000], null);
    $data['settings'] = settings(['vsMin' => 10000000] + $modes);
    $data['weeks']['2026-W47']['vsMode'] = 'eco';
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(80, $a['info']['x']['vp'], 'lundi compté : (0 + 4×100) / 5 = 80 %');
    $data['weeks']['2026-W47']['vsExcl'] = ['d1'];
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(100, $a['info']['x']['vp'], 'lundi exclu : 4×100 / 4 = 100 %');
    T::eq([1, 2, 3, 4], $a['days'], 'jours évalués : mardi à vendredi');
    T::eq(false, $a['info']['x']['below']);
}

function test_donations_excluded(): void
{
    // VS 100 % mais dons à 20 % (sous le plancher 50 %) : SOUS ; dons exclus → seul le VS compte → OK
    $data = one([M, M, M, M, M], 10000);
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(['don'], $a['info']['x']['floor'], 'dons comptés : plancher dons manqué');
    T::eq(true, $a['info']['x']['below']);
    $data['weeks']['2026-W47']['vsExcl'] = ['don'];
    $a = Rules::assess($data, '2026-W47', false);
    T::eq(false, $a['donOn'], 'dons exclus : critère ignoré');
    T::eq(90, $a['req'], 'requis = VS seul');
    T::eq(false, $a['info']['x']['below'], 'VS 100 % → objectifs atteints');
}
