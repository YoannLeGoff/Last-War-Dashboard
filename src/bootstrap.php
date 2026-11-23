<?php
declare(strict_types=1);

define('APP_ROOT', dirname(__DIR__));
require_once __DIR__ . '/Rules.php';
require_once __DIR__ . '/Db.php';
require_once __DIR__ . '/Store.php';
require_once __DIR__ . '/Auth.php';
require_once __DIR__ . '/Api.php';
require_once __DIR__ . '/Branding.php';

function app_config(): array
{
    static $cfg = null;
    if ($cfg === null) {
        $file = APP_ROOT . '/config.php';
        $cfg = is_file($file) ? require $file : require APP_ROOT . '/config.example.php';
    }
    return $cfg;
}

function app_db(): Db
{
    static $db = null;
    if ($db === null) {
        date_default_timezone_set(app_config()['timezone'] ?? 'Europe/Paris');
        $db = new Db(app_config()['db']);
        app_schema_upgrade($db);
    }
    return $db;
}

/**
 * Après un déploiement (FTP, sans accès SSH) : si les fichiers de schéma ont changé depuis la dernière fois,
 * on rejoue les migrations. Elles ne contiennent que des CREATE … IF NOT EXISTS : aucune donnée n'est touchée.
 * L'empreinte est gardée dans settings (schema_v) ; tant qu'elle ne change pas, rien n'est exécuté.
 */
function app_schema_upgrade(Db $db): void
{
    try {
        if (!$db->installed()) return;   // première installation : c'est install.php qui crée le schéma
        $files = glob(APP_ROOT . '/migrations/*.' . $db->driver . '.sql') ?: [];
        $v = md5(implode('|', array_map(fn($f) => basename($f) . ':' . md5_file($f), $files)));
        $cur = $db->value("SELECT v FROM settings WHERE k = 'schema_v'");
        if ($cur !== null && json_decode((string)$cur, true) === $v) return;
        $db->migrate(APP_ROOT . '/migrations');
        $db->upsert('settings', ['k' => 'schema_v', 'v' => json_encode($v)], ['k']);
    } catch (Throwable $e) {
        error_log('[lastwar-hq] mise à jour du schéma : ' . $e->getMessage());
    }
}

function now_iso(): string { return date('c'); }

/** Version publiée : fichier VERSION écrit par scripts/ftp.sh deploy (commit + date) ; « dev » en local. */
function app_version(): string
{
    $f = APP_ROOT . '/VERSION';
    if (is_file($f)) return mb_substr(trim((string)file_get_contents($f)), 0, 60);
    $a = APP_ROOT . '/APP_VERSION';
    return (is_file($a) ? trim((string)file_get_contents($a)) . ' · ' : '') . 'dev';
}

/** Paramètres par défaut (repris du prototype). */
function default_settings(): array
{
    return [
        'name' => 'Mon alliance', 'tag' => '', 'vsMin' => 7200000, 'donMin' => 50000,
        'vsReq' => 90, 'donReq' => 90, 'vsFloor' => 70, 'donFloor' => 50,
        'vipMode' => 'next7', 'avoidRepeat' => true, 'dsMain' => 20, 'dsSubs' => 10,
        'startWeek' => '',
        'dsCloseDay' => 3, 'dsCloseTime' => '20:00',
        'serverUtcOffset' => -2,   // heure du serveur de jeu (ST) : UTC-2
        'rampageAnchor' => '',   // dimanche d'un Rampage Boss (AAAA-MM-JJ) ; l'événement revient tous les 14 jours ; vide = désactivé   // clôture du vote Desert Storm : mercredi 20:00 (0 = dimanche)   // première semaine affichée (« 2026-W47 ») ; vide = pas de limite
        // ordre = priorité du placement automatique (guide : les Hôpitaux d'abord) ; 20 titulaires sur les postes ouverts au début,
        // Silo nucléaire (ouvert à 10 min) et Puits de pétrole (20 min) renforcés en cours de partie
        'buildings' => [
            ['n' => 'Hôpital de campagne I', 'c' => 2],
            ['n' => 'Hôpital de campagne II', 'c' => 2],
            ['n' => 'Hôpital de campagne III', 'c' => 2],
            ['n' => 'Hôpital de campagne IV', 'c' => 2],
            ['n' => 'Raffinerie de pétrole I', 'c' => 2],
            ['n' => 'Raffinerie de pétrole II', 'c' => 2],
            ['n' => "Centre d'information", 'c' => 2],
            ['n' => 'Hub scientifique', 'c' => 2],
            ['n' => 'Arsenal', 'c' => 2],
            ['n' => 'Usine de mercenaires', 'c' => 2],
            ['n' => 'Silo nucléaire (fin de partie)', 'c' => 0],
            ['n' => 'Champs de puits de pétrole', 'c' => 0],
        ],
        'phases' => ['Phase 1 — Ouverture (0–10 min)', 'Phase 2 — Silo nucléaire (10 min)', 'Phase 3 — Puits de pétrole (20 min)'],
    ];
}
