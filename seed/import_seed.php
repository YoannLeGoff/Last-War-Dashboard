<?php
declare(strict_types=1);

/**
 * Import du seed en ligne de commande (idempotent) :
 *   php seed/import_seed.php [fichier.json] [--owner=identifiant --password=… --member=Pseudo]
 * Sur un hébergement sans accès SSH, utilisez plutôt public/install.php.
 */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("CLI uniquement\n"); }
require __DIR__ . '/../src/bootstrap.php';

$args = $argv; array_shift($args);
$opt = []; $file = null;
foreach ($args as $a) {
    if (preg_match('/^--(\w+)=(.*)$/s', $a, $m)) $opt[$m[1]] = $m[2]; else $file = $a;
}
$file ??= __DIR__ . '/lastwar-data-2026-W47.json';

$db = app_db();
echo 'Migrations : ' . implode(', ', $db->migrate(APP_ROOT . '/migrations')) . "\n";
if (is_file($file)) {
    $n = (new Store($db))->importSeed(json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR));
    echo "Import de " . basename($file) . " : " . json_encode($n) . "\n";
} else {
    echo "Pas de fichier seed ($file) : import ignoré.\n";
}
if (!empty($opt['owner'])) {
    $store = new Store($db);
    $mid = !empty($opt['member']) ? Rules::findMember($store->members(), $opt['member']) : null;
    $uid = (new Auth($db))->createUser($opt['owner'], $opt['password'] ?? '', 'owner', $mid);
    echo "Compte owner #$uid « {$opt['owner']} » créé" . ($mid ? " (membre $mid)" : '') . ".\n";
}
