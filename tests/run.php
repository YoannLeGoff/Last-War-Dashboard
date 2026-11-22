<?php
declare(strict_types=1);

/**
 * Lanceur de tests minimal (sans Composer) : php tests/run.php
 * Charge tous les fichiers tests/*Test.php ; chaque fonction test_* est exécutée.
 */
require __DIR__ . '/../src/bootstrap.php';

final class T
{
    public static int $n = 0;
    public static array $fail = [];

    public static function eq($expected, $actual, string $msg = ''): void
    {
        self::$n++;
        if ($expected !== $actual) {
            $bt = debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 2)[1]['function'] ?? '?';
            self::$fail[] = "$bt: $msg\n    attendu : " . var_export($expected, true) . "\n    obtenu  : " . var_export($actual, true);
        }
    }

    public static function ok($cond, string $msg = ''): void { self::eq(true, (bool)$cond, $msg); }
}

foreach (glob(__DIR__ . '/*Test.php') as $f) require $f;
$tests = array_filter(get_defined_functions()['user'], fn($f) => str_starts_with($f, 'test_'));
foreach ($tests as $fn) {
    try { $fn(); } catch (Throwable $e) { T::$fail[] = "$fn: exception " . get_class($e) . ' : ' . $e->getMessage() . ' @' . basename($e->getFile()) . ':' . $e->getLine(); }
}
echo count($tests) . ' tests, ' . T::$n . ' assertions, ' . count(T::$fail) . " échec(s)\n";
foreach (T::$fail as $f) echo "✘ $f\n";
exit(T::$fail ? 1 : 0);
