/* ============================================================
   AMANAH · динамические подписи карточек Настроек
   Вынесено из inline-скрипта settings.html:defer + отдельный файл
   быстрее парсится и попадает в кэш Service Worker.
   ============================================================ */
(function (window, document) {
    'use strict';

    function update() {
        var titleEl = document.getElementById('settings-profile-title');
        var descEl = document.getElementById('settings-profile-desc');
        var themeEl = document.getElementById('settings-theme-value');
        var langEl = document.getElementById('settings-language-value');
        var logged = typeof currentUser !== 'undefined' && currentUser;

        /* Пункт меню всегда называется «Мой профиль» (по ТЗ); у гостя
           в описании остаётся подсказка войти, у пользователя — имя/почта. */
        if (titleEl && typeof T === 'function') {
            titleEl.innerText = T('settings.account.profile');
        }
        if (descEl && typeof T === 'function') {
            descEl.innerText = logged
                ? (currentUser.displayName || currentUser.email)
                : T('settings.account.editLoginDesc');
        }

        if (themeEl && typeof T === 'function') {
            themeEl.innerText = (typeof isDarkTheme === 'function' && isDarkTheme())
                ? T('settings.themeDark') : T('settings.themeLight');
        }
        if (langEl && window.I18N && typeof window.I18N.getName === 'function') {
            langEl.innerText = window.I18N.getName();
        }
    }

    function init() {
        update();
        document.addEventListener('amanah:authchange', update);
        document.addEventListener('amanah:languagechange', update);
        document.addEventListener('amanah:themechange', update);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
