/* Keeps a copy of the game on a phone that has it on its home screen, so that it opens at once and plays without a signal. js/game/app.js sets it going, and only there.
   The page itself is asked for afresh every time there is a signal, so an update is never held back. Every file it names is kept with the stamp in its address; when the page changes, the new files are fetched first, and only then are the old ones thrown away. */
'use strict';
const KEPT = 'bermuda-files', PAGE = new URL('./', self.registration.scope).href, SLOW = 4000;
/* what the page does not name itself */
const ALSO = ['images/isles.jpg', 'images/sea.jpg', 'audio/music.mp3'];
const named = page => [...page.matchAll(/(?:src|href)="((?:js|css|images|fonts)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]);
async function keep(page) {
  const box = await caches.open(KEPT), was = await box.match(PAGE); if (was && await was.text() === page) return;
  const have = new Set((await box.keys()).map(q => q.url)), all = new Set([...named(page), ...ALSO].map(name => new URL(name, PAGE).href));
  const fetched = async url => { /* a stamped file never changes */ if (url.includes('?v=') && have.has(url)) return; const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); await box.put(url, r); };
  await Promise.all([...all].map(fetched));
  /* the rules for a friends' game are only asked for by online.js, which knows their stamp */
  const online = [...all].find(url => url.includes('/online.js')), stamp = online && /STAMP='(\?v=\w+)'/.exec(await (await box.match(online)).text());
  if (stamp) { const url = new URL('js/referee.js' + stamp[1], PAGE).href; all.add(url); await fetched(url); }
  await box.put(PAGE, new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  for (const q of await box.keys()) if (q.url !== PAGE && !all.has(q.url)) await box.delete(q);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(PAGE, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('no page'); return r.text(); }).then(keep)); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, url = new URL(q.url); if (q.method !== 'GET' || url.origin !== self.location.origin || q.headers.has('range')) return;
  if (q.mode === 'navigate') {
    if (![PAGE, PAGE + 'index.html'].includes(url.origin + url.pathname)) return;
    const fresh = fetch(q).then(r => { if (r.ok) e.waitUntil(r.clone().text().then(keep).catch(() => { })); return r; });
    e.respondWith((async () => {
      const kept = () => caches.open(KEPT).then(box => box.match(PAGE)), late = new Promise(done => setTimeout(done, SLOW));
      /* no signal, or hardly any: the copy. With no copy there is nothing for it but to wait */
      const r = await Promise.race([fresh.catch(() => null), late]); return r && r.ok ? r : await kept() || fresh;
    })());
  } else e.respondWith(caches.open(KEPT).then(box => box.match(q)).then(r => r || fetch(q)));
});
