// App-shell cache for weak connections. API calls stay on the network so a
// cached GET can never pretend a quiz or event was saved.
const CACHE = 'pixel-hills-shell-v1'
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/atom.svg', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api')) return

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          void caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached
        // Only pages fall back to the shell. A script answered with HTML would fail in a confusing way.
        const shell = request.mode === 'navigate' ? await caches.match('/index.html') : undefined
        if (shell) return shell
        return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
      }),
  )
})
