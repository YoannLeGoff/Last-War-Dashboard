<?php
declare(strict_types=1);

/**
 * Identité du site : logo envoyé par un R4/R5.
 * Le fichier est rangé dans data/ (hors racine web) et servi par /api/?r=logo.
 * Le front le réduit à 256 px avant l'envoi ; ici on vérifie que c'est bien une image PNG, JPEG ou WebP.
 */
final class Branding
{
    public const MAX_BYTES = 300000;
    private const TYPES = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];

    public static function file(): string { return APP_ROOT . '/data/logo.img'; }

    public static function saveLogo(Store $S, string $dataUrl): void
    {
        if (!preg_match('#^data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$#', $dataUrl, $m)) throw new ApiError('err_logo');
        $bin = base64_decode($m[2], true);
        if ($bin === false || strlen($bin) > self::MAX_BYTES) throw new ApiError('err_logo');
        $info = @getimagesizefromstring($bin);
        if (!$info || !isset(self::TYPES[$info['mime']]) || $info[0] > 1024 || $info[1] > 1024) throw new ApiError('err_logo');
        $dir = dirname(self::file());
        if (!is_dir($dir)) mkdir($dir, 0770, true);
        if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
        if (file_put_contents(self::file(), $bin, LOCK_EX) === false) throw new ApiError('w_err', 500);
        $S->setSetting('logo', ['v' => time(), 'type' => $info['mime']]);
    }

    public static function removeLogo(Store $S): void
    {
        @unlink(self::file());
        $S->setSetting('logo', null);
    }

    /** Envoie le logo (route publique : il s'affiche aussi sur la page de connexion). */
    public static function serve(Store $S): never
    {
        $logo = $S->settings()['logo'] ?? null;
        if (!is_array($logo) || !is_file(self::file()) || !isset(self::TYPES[$logo['type'] ?? ''])) {
            http_response_code(404); exit;
        }
        header('Content-Type: ' . $logo['type']);
        header('Cache-Control: public, max-age=31536000, immutable'); // l'URL change avec ?v=
        header('Content-Length: ' . filesize(self::file()));
        readfile(self::file());
        exit;
    }

    /** Ce que voit une personne non connectée : le logo (et la couleur du site), rien d'autre. */
    public static function public(Store $S): array
    {
        $s = $S->settings();
        return ['color' => $s['color'] ?? '', 'logo' => is_array($s['logo'] ?? null) ? (int)$s['logo']['v'] : 0];
    }

    /**
     * Manifeste PWA. Il est public (le navigateur le lit sans session) : il ne donne donc pas le nom de l'alliance,
     * seulement un nom générique. URLs relatives à /api/.
     */
    public static function manifest(Store $S): array
    {
        return [
            'id' => '../', 'name' => 'QG Alliance — Last War', 'short_name' => 'QG Alliance', 'description' => 'QG Alliance — Last War',
            'start_url' => '../', 'scope' => '../', 'display' => 'standalone', 'orientation' => 'portrait',
            'background_color' => '#12161B', 'theme_color' => '#12161B',
            'icons' => [
                ['src' => '../icons/icon-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'],
                ['src' => '../icons/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'],
                ['src' => '../icons/maskable-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable'],
            ],
        ];
    }
}
