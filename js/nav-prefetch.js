/* ============================================================
   AMANAH · мгновенные переходы между экранами
   При наведении/касании пункта нижней навигации один раз создаём
   <link rel="prefetch"> — браузер заранее кладёт страницу в кэш,
   а Service Worker мгновенно отдаёт её при клике.
   Ничего не блокирует первый рендер: всё после DOMContentLoaded.
   ============================================================ */
(function (window, document) {
    'use strict';

    var done = {};

    function prefetch(href) {
        if (!href || done[href]) return;
        if (href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
        done[href] = true;
        var link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'document';
        link.href = href;
        document.head.appendChild(link);
    }

    function init() {
        var items = document.querySelectorAll('.bottom-nav a[href], .card[onclick*="location"], a[href$=".html"]');
        Array.prototype.forEach.call(items, function (el) {
            var href = el.getAttribute('href');
            if (!href) return;
            el.addEventListener('pointerenter', function () { prefetch(href); }, { passive: true });
            el.addEventListener('touchstart', function () { prefetch(href); }, { passive: true });
        });

        /* Соседние экраны настроек — самые частые переходы */
        ['profile.html', 'settings.html', 'qa.html', 'privacy.html'].forEach(function (p) {
            if (window.location.pathname.indexOf(p) < 0) {
                /* не злоупотребляем трафиком: только по жесту + фоном */
                window.addEventListener('load', function () {
                    if (window.requestIdleCallback) {
                        window.requestIdleCallback(function () { prefetch(p); });
                    }
                }, { once: true });
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
