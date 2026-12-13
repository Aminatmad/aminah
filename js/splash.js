/* ============================================================
   AMANAH · Логика Splash Screen
   Показываем ТОЛЬКО при первом заходе в этой вкладке или при явной
   перезагрузке. При переходах между разделами (обычный navigate и
   back_forward) сразу убираем заставку — не раздражаем пользователя.
   ============================================================ */
(function (window, document) {
    'use strict';
    var el = document.getElementById('am-splash');
    if (!el) return;

    function remove() {
        document.documentElement.classList.remove('am-splash-on');
        if (el.parentNode) el.parentNode.removeChild(el);
    }

    /* Тип навигации: navigate / reload / back_forward */
    var type = 'navigate';
    try {
        var n = (window.performance && performance.getEntriesByType)
            ? performance.getEntriesByType('navigation')[0] : null;
        if (n && n.type) type = n.type;
        else if (window.performance && performance.navigation) {
            type = performance.navigation.type === 1 ? 'reload'
                 : performance.navigation.type === 2 ? 'back_forward' : 'navigate';
        }
    } catch (e) { /* ignore */ }

    var done = false;
    try { done = sessionStorage.getItem('amanah_splash_done') === '1'; } catch (e) {}

    if (done && type !== 'reload') { remove(); return; }
    try { sessionStorage.setItem('amanah_splash_done', '1'); } catch (e) {}

    /* Подпись под логотипом: язык уже известен из раннего head-скрипта */
    var lang = (document.documentElement.lang || 'ru').slice(0, 2);
    var tag = el.querySelector('[data-i18n="splash.tagline"]');
    if (tag) {
        var txt = lang === 'en' ? tag.getAttribute('data-splash-en')
                : lang === 'ar' ? tag.getAttribute('data-splash-ar') : null;
        if (txt) tag.textContent = txt;
    }

    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.documentElement.classList.add('am-splash-on');
    el.classList.add('is-playing');

    var hold = reduce ? 400 : 2800;   /* сборка + текст + пауза 1–2 с */
    var fade = reduce ? 180 : 700;    /* плавное растворение */
    setTimeout(function () { el.classList.add('is-leaving'); }, hold);
    setTimeout(remove, hold + fade);
    /* Страховка для bfcache/перехода во время заставки */
    window.addEventListener('pagehide', remove, { once: true });
})(window, document);
