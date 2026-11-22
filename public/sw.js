/* Service worker du QG Alliance (PWA).
 * - Interface (HTML, JS, CSS, icônes, polices) : servie depuis le cache puis rafraîchie en arrière-plan.
 * - API (/api/) : toujours le réseau, JAMAIS mise en cache (données de l'alliance, sessions).
 * BUILD est remplacé par l'identifiant du commit au déploiement : un nouveau déploiement = un nouveau sw.js,
 * donc le navigateur installe la nouvelle version, retélécharge l'interface et la page propose de recharger.
 * En développement (BUILD non remplacé), tout passe par le réseau : les modifications s'affichent immédiatement.
 */
const BUILD = "__BUILD__";
const DEV = BUILD === "__" + "BUILD__";
const CACHE = "lwhq-" + BUILD;
const SHELL = ["./", "index.html", "assets/tokens.css", "assets/styles.css", "assets/i18n.js", "assets/i18n-app.js", "assets/i18n-pt.js", "assets/app.js",
  "icons/icon-small.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  // cache: "reload" : on prend les fichiers sur le serveur, pas dans le cache HTTP du navigateur
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("lwhq-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // API, installation, logo de l'alliance : réseau uniquement
  if (url.origin === location.origin && (url.pathname.includes("/api/") || url.pathname.endsWith("install.php"))) return;
  const sameOrigin = url.origin === location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !fonts) return;
  // développement : le réseau d'abord pour tout, le cache seulement hors ligne
  if (DEV) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })
      .catch(() => caches.match(req).then(h => h || caches.match("index.html"))));
    return;
  }

  // pages : le réseau d'abord (version à jour), le cache si hors ligne
  if (req.mode === "navigate") {
    // seule l'application elle-même sert de page hors ligne (pas le guide ni les autres pages)
    const isApp = new URL(req.url).pathname === new URL("./", self.registration.scope).pathname || url.pathname.endsWith("/index.html");
    e.respondWith(fetch(req).then(r => { if (isApp && r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put("index.html", c)); } return r; })
      .catch(() => isApp ? caches.match("index.html") : caches.match(req)));
    return;
  }
  // fichiers statiques : le cache d'abord, mis à jour en arrière-plan
  e.respondWith(caches.open(CACHE).then(cache => cache.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") cache.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
