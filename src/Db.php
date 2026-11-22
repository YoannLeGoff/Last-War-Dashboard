<?php
declare(strict_types=1);

/** Accès PDO minimal, compatible SQLite et MySQL/MariaDB. */
final class Db
{
    public PDO $pdo;
    public string $driver;

    public function __construct(array $cfg)
    {
        $this->driver = $cfg['driver'] === 'mysql' ? 'mysql' : 'sqlite';
        $opt = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false];
        if ($this->driver === 'mysql') {
            $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $cfg['host'], $cfg['port'] ?? '3306', $cfg['name']);
            $this->pdo = new PDO($dsn, $cfg['user'], $cfg['pass'], $opt);
            $this->pdo->exec("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        } else {
            $mem = $cfg['path'] === ':memory:';
            $dir = dirname($cfg['path']);
            if (!$mem && !is_dir($dir)) mkdir($dir, 0770, true);
            // au cas où le dossier serait accessible depuis le web
            if (!$mem && !is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
            $this->pdo = new PDO('sqlite:' . $cfg['path'], null, null, $opt);
            $this->pdo->exec('PRAGMA journal_mode = WAL');
            $this->pdo->exec('PRAGMA busy_timeout = 5000');
        }
    }

    public function run(string $sql, array $p = []): PDOStatement
    {
        $st = $this->pdo->prepare($sql);
        $st->execute($p);
        return $st;
    }

    public function all(string $sql, array $p = []): array { return $this->run($sql, $p)->fetchAll(); }

    public function one(string $sql, array $p = []): ?array
    {
        $r = $this->run($sql, $p)->fetch();
        return $r === false ? null : $r;
    }

    public function value(string $sql, array $p = [])
    {
        $r = $this->run($sql, $p)->fetchColumn();
        return $r === false ? null : $r;
    }

    /** INSERT … ou mise à jour si la clé primaire existe déjà. */
    public function upsert(string $table, array $row, array $keys): void
    {
        $cols = array_keys($row);
        $ph = implode(',', array_fill(0, count($cols), '?'));
        $upd = array_values(array_diff($cols, $keys));
        $sql = "INSERT INTO $table (" . implode(',', $cols) . ") VALUES ($ph)";
        if ($this->driver === 'mysql') {
            $sql .= $upd ? ' ON DUPLICATE KEY UPDATE ' . implode(',', array_map(fn($c) => "$c=VALUES($c)", $upd))
                         : ' ON DUPLICATE KEY UPDATE ' . $keys[0] . '=' . $keys[0];
        } else {
            $sql .= ' ON CONFLICT(' . implode(',', $keys) . ') DO ' . ($upd ? 'UPDATE SET ' . implode(',', array_map(fn($c) => "$c=excluded.$c", $upd)) : 'NOTHING');
        }
        $this->run($sql, array_values($row));
    }

    public function tx(callable $fn)
    {
        $this->pdo->beginTransaction();
        try { $r = $fn($this); $this->pdo->commit(); return $r; }
        catch (Throwable $e) { $this->pdo->rollBack(); throw $e; }
    }

    public function migrate(string $dir): array
    {
        $done = [];
        foreach (glob($dir . '/*.' . $this->driver . '.sql') as $f) {
            $sql = file_get_contents($f);
            foreach (array_filter(array_map('trim', explode(';', preg_replace('/^--.*$/m', '', $sql)))) as $stmt) {
                // ALTER TABLE … ADD COLUMN est rejoué à chaque mise à jour du schéma : colonne déjà là = rien à faire
                if (preg_match('/^ALTER\s+TABLE\s+\w+\s+ADD\s+COLUMN/i', $stmt)) {
                    try { $this->pdo->exec($stmt); } catch (Throwable $e) { if (!preg_match('/duplicate/i', $e->getMessage())) throw $e; }
                    continue;
                }
                $this->pdo->exec($stmt);
            }
            $done[] = basename($f);
        }
        return $done;
    }

    public function installed(): bool
    {
        try { $this->pdo->query('SELECT 1 FROM users LIMIT 1'); return true; } catch (Throwable $e) { return false; }
    }
}
