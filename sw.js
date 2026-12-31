/* sw antigo da raiz: se desliga. Cada app tem o seu na própria pasta. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister()));
