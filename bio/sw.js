'use strict';
/* Only for the card that is kept on a home screen (contact.js asks for it there and nowhere else). With a network everything comes from the network;
   without one, what was loaded last opens again: his name, his number and the code are at hand anywhere. */
const KEPT = 'bio', HERE = new URL('./', location).href;
addEventListener('install', () => skipWaiting());
addEventListener('activate', event => event.waitUntil(clients.claim()));
const keep = async (request, answer) => {
  const kept = await caches.open(KEPT), path = new URL(request.url || request).pathname;
  for (const old of await kept.keys()) if (new URL(old.url).pathname === path) await kept.delete(old);      // of each file only the newest
  await kept.put(request, answer);
};
addEventListener('message', event => event.waitUntil(Promise.all(event.data.filter(url => url.startsWith(HERE)).map(async url => {
  if (!await (await caches.open(KEPT)).match(url)) { const answer = await fetch(url); if (answer.ok) await keep(url, answer); }
})).catch(() => {})));
addEventListener('fetch', event => {
  const {request} = event; if (request.method !== 'GET' || !request.url.startsWith(HERE)) return;
  event.respondWith(fetch(request).then(answer => { if (answer.status === 200) event.waitUntil(keep(request, answer.clone())); return answer; }).catch(async error => {
    const own = await (await caches.open(KEPT)).match(request, {ignoreSearch: true}); if (own) return own; throw error;
  }));
});
