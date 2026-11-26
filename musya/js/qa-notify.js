/* ============================================================
   AMANAH · глобальные уведомления об ответах на вопросы
   Подключается на ВСЕХ страницах приложения. Слушает Realtime Database
   и, когда администратор отвечает на вопрос текущего пользователя,
   показывает тост «Вам пришел ответ на вопрос!».

   Клик по тосту -> qa.html (раздел «Мои вопросы»).
   ============================================================ */
(function (window, document) {
    'use strict';

    var SHOW_MS = 4000;      // 3–4 секунды на экране
    var seen = {};           // ключи вопросов, на которые уже есть ответ
    var firstSnapshot = true;
    var toastEl = null;
    var hideTimer = null;
    var removeTimer = null;

    function t(key, fallback) {
        if (typeof window.T === 'function') return window.T(key, null, fallback);
        if (window.I18N && typeof window.I18N.t === 'function') return window.I18N.t(key, null, fallback);
        return fallback;
    }

    var ICON_ENVELOPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 6.5l9 6.5 9-6.5"/></svg>';
    var ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

    function isQaPage() {
        /* Если раздел «Мои вопросы» уже на этой странице — прокручиваем к нему,
           иначе переходим на qa.html */
        return !!document.getElementById('qa-history');
    }

    function openQuestions() {
        if (isQaPage()) {
            var section = document.getElementById('qa-history');
            if (section) {
                try { section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
                catch (e) { section.scrollIntoView(); }
            }
        } else {
            window.location.href = 'qa.html#qa-history';
        }
        hideToast();
    }

    function hideToast() {
        if (!toastEl) return;
        var el = toastEl;
        toastEl = null;
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        if (removeTimer) { clearTimeout(removeTimer); removeTimer = null; }
        el.classList.remove('is-visible');
        el.classList.add('is-leaving');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450);
    }

    function showToast() {
        /* Не плодим несколько тостов подряд */
        if (toastEl) { hideToast(); }

        var el = document.createElement('div');
        el.className = 'qa-answer-toast';
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.setAttribute('aria-label', t('qa.toast.newAnswer', 'Вам пришел ответ на вопрос!'));
        el.innerHTML = [
            '<span class="qa-answer-toast__icon" aria-hidden="true">' + ICON_ENVELOPE + '</span>',
            '<span class="qa-answer-toast__body">',
                '<strong class="qa-answer-toast__title">' + t('qa.toast.newAnswer', 'Вам пришел ответ на вопрос!') + '</strong>',
                '<span class="qa-answer-toast__hint">' + t('qa.toast.openQuestions', 'Открыть «Мои вопросы»') + '</span>',
            '</span>',
            '<span class="qa-answer-toast__arrow" aria-hidden="true">' + ICON_ARROW + '</span>'
        ].join('');

        el.addEventListener('click', openQuestions);
        el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openQuestions(); }
        });

        document.body.appendChild(el);
        toastEl = el;

        /* Плавный выезд */
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { el.classList.add('is-visible'); });
        });

        hideTimer = setTimeout(function () { hideToast(); }, SHOW_MS);
    }

    function start() {
        var FB = window.AmanahFirebase;
        if (!FB || typeof FB.watchQuestions !== 'function') return;

        FB.watchQuestions(function (list) {
            var myIds = FB.myIds();
            var answeredNow = {};
            var freshForMe = false;

            list.forEach(function (q) {
                var hasAnswer = q.status === FB.STATUS_ANSWERED || !!q.answer;
                if (!hasAnswer) return;
                answeredNow[q.key] = true;
                if (myIds.indexOf(String(q.userId || '')) >= 0 && !seen[q.key]) {
                    freshForMe = true;
                }
            });

            seen = answeredNow;

            /* Первый снимок — это уже существующие данные, не «новый ответ» */
            if (firstSnapshot) { firstSnapshot = false; return; }
            if (freshForMe) showToast();
        }, function () {
            /* Нет соединения — просто молчим, интерфейс работает на кэше */
        }).catch(function () {
            /* Firebase недоступен (офлайн / CDN) — уведомления не ломают страницу */
        });
    }

    function init() { start(); }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
