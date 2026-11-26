/* ============================================================
   AMANAH · доступ к кнопке «Админ-панель» в Настройках
   Кнопка видна, только если email текущего пользователя есть
   в узле Firebase admins/ (или это главный админ).
   Подключается на settings.html.
   ============================================================ */
(function (window, document) {
    'use strict';

    function norm(email) { return String(email == null ? '' : email).trim().toLowerCase(); }

    function update() {
        var card = document.getElementById('admin-entry');
        if (!card) return;
        var FB = window.AmanahFirebase;
        if (!FB) { card.hidden = true; return; }

        var user = null;
        try { user = typeof FB.currentUser === 'function' ? FB.currentUser() : null; }
        catch (e) { user = null; }

        var email = user && user.email ? norm(user.email) : '';
        var allowed = false;
        if (email && typeof FB.isAdmin === 'function') {
            try { allowed = FB.isAdmin(email); } catch (e) { allowed = false; }
        }
        card.hidden = !allowed;
    }

    function init() {
        var FB = window.AmanahFirebase;
        if (!FB) return;

        update();

        if (typeof FB.onAuth === 'function') {
            FB.onAuth(update).catch(function () { update(); });
        }
        if (typeof FB.watchAdmins === 'function') {
            FB.watchAdmins(update);
        }

        document.addEventListener('amanah:qaauthchange', update);
        document.addEventListener('amanah:adminschange', update);
        document.addEventListener('amanah:authchange', update);
        document.addEventListener('amanah:languagechange', update);

        /* Firebase восстанавливает вход асинхронно */
        [400, 1400, 3200].forEach(function (ms) { setTimeout(update, ms); });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
