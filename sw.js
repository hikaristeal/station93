// Keeps the app itself on the tablet so it opens with no signal. Your data is not stored here.
// A new version installs in the background and waits; the app's Settings shows a green
// "Install update" button and only switches over after you confirm.
const V = 'st93-2.37.0';
const SHELL = ['./', './index.html', './config.js', './geo.js', './zones.js', './ntypes.js', './changelog.js', './arcade93.js', './icons.js', './drafting.js', './drafting.css', './exchange.js', './staff.js', './ta905-front.png', './ta905-side.png', './eg906-front.png', './eg906-side.png', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-v2-192.png', './icon-v2-512.png', './icon-v2-maskable-512.png', './icon-monochrome-512.png', './notify-192.png', './badge-96.png'];
self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache so the new version really gets the new files
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map(async (u) => { const r = await fetch(new Request(u + (u.includes('?') ? '&' : '?') + 'v=' + V, {cache: 'reload'})); if (!r.ok) throw new Error('Could not fetch ' + u); await c.put(new Request(u), r); }))));   // 2.36.3: a unique ?v= per version gets fresh files past the GitHub Pages CDN cache
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && e.data.type === 'VERSION' && e.ports && e.ports[0]) e.ports[0].postMessage({version: V.replace('st93-', '')});
});
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('st93-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Google sign-in and Drive always go to the network
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    if (hit) return hit;                                   // this version's own files, even offline
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { return (await c.match('./index.html')) || Response.error(); }
  }));
});
// 2.37.0: Instant dispatch push - the Station 93 push service sends one for each new Bryx dispatch (call type + street only).
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  const test = d.kind === 'test';
  const title = test ? 'Station 93 test push' : 'Bryx: ' + ([d.type, d.street].filter(Boolean).join(' - ') || 'new dispatch');
  const body = test ? 'Instant dispatch push works on this device.' : (d.units ? 'Units: ' + d.units : 'Open Station 93');
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, {body, tag: d.tag || 'st93-bryx', renotify: true, requireInteraction: !test, icon: 'notify-192.png', badge: 'badge-96.png', vibrate: [400, 150, 400, 150, 400], data: {id: '', push: d}}),
    self.clients.matchAll({type: 'window', includeUncontrolled: true}).then((cs) => cs.forEach((c) => c.postMessage({type: 'BRYX_PUSH', push: d})))
  ]));
});
// Tapping a Station 93 pop-up opens the app on that call.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = (e.notification.data || {}).id || '';
  const url = new URL('./' + (id ? '?call=' + encodeURIComponent(id) : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then((cs) => {
    for (const c of cs) { if ('focus' in c) { if (id) c.postMessage({open: id}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
