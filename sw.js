/* ============================================================
   AMANAH · Service Worker v44
   - системные уведомления (в т.ч. в standalone / PWA «на Домой»)
   - обработчик `push` для будущего FCM/VAPID-сервера: когда приложение
     ПОЛНОСТЬЮ закрыто, уведомление придёт именно сюда.
   - `notificationclick` открывает нужный экран приложения.
   - «Мгновенные переходы»: ВСЕ страницы и вся статика в shell-кэше,
     HTML — network-first с обновлением кэша, статика —
     stale-while-revalidate (мгновенный ответ из кэша + тихое обновление).
   - версионированный CACHE: при ?v=3 старые кэши удаляются на activate.
   ============================================================ */
(function (self) {
    'use strict';

    var CACHE = 'amanah-shell-v70';

    /* Всё, что нужно приложению целиком. Отсутствующие файлы просто
       пропускаются — install не падает из-за одной картинки. */
    var SHELL = [
        './', './index.html', './catalog.html', './sira.html', './seerah.html', './prophet.html', './dua.html',
        './profile.html', './settings.html', './qa.html', './admin.html',
        './privacy.html', './edit-profile.html', './rekvizity.html',
        './manifest.webmanifest',
        './css/style.css', './css/splash.css', './css/premium.css', './css/about.css',
        './css/qa.css', './css/admin.css', './css/sira.css', './css/prophets.css',
         './css/prophet-chapter.css',
        './js/translations.js', './js/splash.js', './js/app.js', './js/firebase-config.js',
        './js/data.js', './js/notifications.js', './js/premium.js',
        './js/qa.js', './js/admin.js', './js/qa-notify.js',
        './js/account-modal.js', './js/about.js', './js/admin-access.js',
        './js/payment-config.js', './js/payment.js',
        './js/edit-profile.js', './js/account-delete.js', './js/nav-prefetch.js',
        './js/prophets.js', './js/prophet-maps.js', './js/prophet-map.js',
         './js/prophet-chapters.js',
        './js/lessons-aqeedah.js', './js/lessons-fiqh.js',
        './js/lessons-sira.js', './js/lessons-content.js',
        './js/dua-app.js', './js/dua-details.js',
        './js/sira.js', './js/sira-content.js',
        './images/ico-192.jpg', './images/ico-180.png', './images/icon-512.jpg',
        './images/osnova-cover.png',
        './images/osnova-cover-ru.png', './images/osnova-cover-en.png', './images/osnova-cover-ar.png',
        './images/book-cover-2.png', './images/book-cover-3.png', './images/book-cover-4.png',
        './images/book-cover-5.png', './images/book-cover-6.png', './images/book-cover-7.png',
        './images/book-cover-8.png', './images/book-cover-9.png', './images/book-cover-10.png',
        './images/book-cover-11.png', './images/book-cover-12.png',
        './images/book-cover-2-en.png', './images/book-cover-3-en.png', './images/book-cover-4-en.png',
        './images/book-cover-5-en.png', './images/book-cover-6-en.png', './images/book-cover-7-en.png',
        './images/book-cover-8-en.png', './images/book-cover-9-en.png', './images/book-cover-10-en.png',
        './images/book-cover-11-en.png', './images/book-cover-12-en.png',
        './images/book-cover-2-ar.png', './images/book-cover-3-ar.png', './images/book-cover-4-ar.png',
        './images/book-cover-5-ar.png', './images/book-cover-6-ar.png', './images/book-cover-7-ar.png',
        './images/book-cover-8-ar.png', './images/book-cover-9-ar.png', './images/book-cover-10-ar.png',
        './images/book-cover-11-ar.png', './images/book-cover-12-ar.png'
    ];

    self.addEventListener('install', function (event) {
        event.waitUntil(
            caches.open(CACHE).then(function (cache) {
                return Promise.all(SHELL.map(function (url) {
                    return cache.add(new Request(url, { cache: 'reload' }))
                        .catch(function () { return null; });
                }));
            }).then(function () { return self.skipWaiting(); })
        );
    });

    self.addEventListener('activate', function (event) {
        event.waitUntil(
            caches.keys().then(function (keys) {
                return Promise.all(keys.filter(function (k) {
                    return k.indexOf('amanah-shell-') === 0 && k !== CACHE;
                }).map(function (k) { return caches.delete(k); }));
            }).then(function () { return self.clients.claim(); })
        );
    });

    self.addEventListener('fetch', function (event) {
        var req = event.request;
        if (req.method !== 'GET') return;
        var url = new URL(req.url);
        if (url.origin !== self.location.origin) return;

        /* ---------- Навигация: сеть сразу, кэш обновляем в фоне ---------- */
        if (req.mode === 'navigate') {
            event.respondWith(
                fetch(req).then(function (res) {
                    if (res && res.ok) {
                        var copy = res.clone();
                        caches.open(CACHE).then(function (c) { c.put(req, copy); });
                    }
                    return res;
                }).catch(function () {
                    return caches.match(req, { ignoreSearch: true }).then(function (r) {
                        return r || caches.match('./index.html');
                    });
                })
            );
            return;
        }

        /* ---------- Статика: мгновенно из кэша + тихое обновление ---------- */
        if (/\/(css|js|images)\//.test(url.pathname) || url.pathname.indexOf('.webmanifest') >= 0) {
            event.respondWith(
                caches.match(req).then(function (cached) {
                    var network = fetch(req).then(function (res) {
                        if (res && res.ok) {
                            var copy = res.clone();
                            caches.open(CACHE).then(function (c) { c.put(req, copy); });
                        }
                        return res;
                    }).catch(function () { return cached || Response.error(); });
                    return cached || network;
                })
            );
        }
    });

    /* ---------- Показ уведомления ---------- */
    function buildOptions(payload) {
        var p = payload || {};
        return {
            body: p.body || '',
            icon: p.icon || './images/ico-192.jpg',
            badge: p.badge || './images/ico-192.jpg',
            tag: p.tag || 'amanah-qa',
            renotify: !!p.renotify,
            data: { url: p.url || './qa.html#qa-history', kind: p.kind || 'answer' },
            actions: [],
            vibrate: [120, 60, 120],
            requireInteraction: false
        };
    }

    function show(payload) {
        return self.registration.showNotification(
            payload && payload.title ? payload.title : 'AMANAH', buildOptions(payload));
    }

    /* Настоящий Web Push (при закрытом приложении) — приходит от push-сервиса
       (Firebase Cloud Messaging / VAPID). Обработчик готов: достаточно отправить
       JSON { title, body, tag, url, kind } на адрес подписки (subscription endpoint). */
    self.addEventListener('push', function (event) {
        var payload = {};
        if (event.data) {
            try { payload = event.data.json(); }
            catch (e) { payload = { title: 'AMANAH', body: event.data.text() }; }
        }
        event.waitUntil(show(payload));
    });

    /* Страница просит SW показать системное уведомление (работает, когда
       приложение открыто / свёрнуто / установлено в standalone). */
    self.addEventListener('message', function (event) {
        var msg = event.data || {};
        if (msg.type === 'AMANAH_SHOW_NOTIFICATION') {
            event.waitUntil(show(msg.payload || {}));
        } else if (msg.type === 'AMANAH_SKIP_WAITING') {
            self.skipWaiting();
        }
    });

    self.addEventListener('notificationclick', function (event) {
        event.notification.close();
        var target = (event.notification.data && event.notification.data.url) || './qa.html#qa-history';
        event.waitUntil(
            self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
                for (var i = 0; i < list.length; i++) {
                    var client = list[i];
                    if (new URL(client.url).origin === self.location.origin) {
                        return client.focus().then(function () {
                            if (client.navigate) return client.navigate(target);
                        });
                    }
                }
                return self.clients.openWindow ? self.clients.openWindow(target) : null;
            })
        );
    });
})(self);
