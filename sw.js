// Service Worker for Habit Tracker PWA
// ====================================

const CACHE_NAME = 'habit-tracker-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/manifest.json'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Caching app assets');
            return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
                console.log('Cache addAll error:', err);
                // Don't fail installation if caching fails
                return Promise.resolve();
            });
        })
    );
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((response) => {
            // Return cached response if available
            if (response) {
                // Update cache in background
                updateCache(event.request);
                return response;
            }

            // Otherwise fetch from network
            return fetch(event.request)
                .then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type === 'error') {
                        return response;
                    }

                    // Clone and cache the response
                    const clonedResponse = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, clonedResponse);
                    });

                    return response;
                })
                .catch((error) => {
                    console.log('Fetch failed:', error);
                    // Return offline fallback or cached response
                    return caches.match('/index.html');
                });
        })
    );
});

// Helper function to update cache in background
function updateCache(request) {
    return fetch(request).then((response) => {
        if (!response || response.status !== 200) {
            return;
        }
        const clonedResponse = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, clonedResponse);
        });
    }).catch(() => {
        // Update failed, continue with cached version
    });
}

// Handle messages from clients
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
