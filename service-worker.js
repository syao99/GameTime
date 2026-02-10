// GameTime3 Service Worker
// Provides offline functionality for the game timer device

const CACHE_VERSION = 'v1';
const CACHE_NAME = 'gametime3-' + CACHE_VERSION;

// Static assets to cache on install
const STATIC_ASSETS = [
	'/',
	'/index.html',
	'/js/gt.js',
	'/css/styles.css',
	'/css/reset.css',
	'/lib/webbits.css',
	'/lib/lz-string.min.js',
	'/lib/numeral.min.js',
	'/lib/fontawesome-free-6.7.2-web/css/all.min.css',
	'/lib/fontawesome-free-6.7.2-web/webfonts/fa-solid-900.woff2',
	'/lib/fontawesome-free-6.7.2-web/webfonts/fa-solid-900.ttf',
	'/css/fonts/Rajdhani-Bold.ttf',
	'/css/fonts/Rajdhani-Medium.ttf',
	'/css/fonts/Rajdhani-Regular.ttf',
	'/css/fonts/Rajdhani-SemiBold.ttf',
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
	console.log('[SW] Installing service worker...');
	event.waitUntil(
		caches.open(CACHE_NAME)
			.then((cache) => {
				console.log('[SW] Caching static assets');
				return cache.addAll(STATIC_ASSETS);
			})
			.then(() => {
				console.log('[SW] Service worker installed successfully');
				return self.skipWaiting(); // Activate immediately
			})
			.catch((error) => {
				console.error('[SW] Installation failed:', error);
			})
	);
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
	console.log('[SW] Activating service worker...');
	event.waitUntil(
		caches.keys()
			.then((cacheNames) => {
				return Promise.all(
					cacheNames.map((cacheName) => {
						if (cacheName.startsWith('gametime3-') && cacheName !== CACHE_NAME) {
							console.log('[SW] Deleting old cache:', cacheName);
							return caches.delete(cacheName);
						}
					})
				);
			})
			.then(() => {
				console.log('[SW] Service worker activated');
				return self.clients.claim(); // Take control immediately
			})
	);
});

// Fetch event - serve from cache, with network fallback
self.addEventListener('fetch', (event) => {
	const url = new URL(event.request.url);

	// Handle audio files separately (network-first with cache fallback)
	if (url.pathname.startsWith('/audio/')) {
		event.respondWith(
			fetch(event.request)
				.then((response) => {
					// Cache the audio file for future offline use
					const responseClone = response.clone();
					caches.open(CACHE_NAME).then((cache) => {
						cache.put(event.request, responseClone);
					});
					return response;
				})
				.catch(() => {
					// If network fails, try cache
					return caches.match(event.request);
				})
		);
		return;
	}

	// Cache-first strategy for static assets
	event.respondWith(
		caches.match(event.request)
			.then((cachedResponse) => {
				if (cachedResponse) {
					return cachedResponse;
				}
				// Not in cache, fetch from network
				return fetch(event.request)
					.then((response) => {
						// Cache new responses for offline use
						if (response.status === 200) {
							const responseClone = response.clone();
							caches.open(CACHE_NAME).then((cache) => {
								cache.put(event.request, responseClone);
							});
						}
						return response;
					})
					.catch((error) => {
						console.error('[SW] Fetch failed:', error);
						// Could return a custom offline page here
						throw error;
					});
			})
	);
});
