/* ============================================================
   AMANAH · системные push-уведомления
   - один раз запрашивает разрешение (флаг в localStorage)
   - регистрирует sw.js и показывает уведомления через Service Worker
     (работает в PWA / standalone и когда вкладка свёрнута)
   - слушает Firebase questions/:
       * ответ на МОЙ вопрос  -> «Вам пришел ответ на вопрос!»
       * НОВЫЙ вопрос у админа -> «Новый вопрос от пользователя!»
   - sw.js уже содержит обработчик `push`, поэтому при подключении
     FCM/VAPID-сервера уведомления придут и при ПОЛНОСТЬЮ закрытом приложении
   ============================================================ */
(function (window, document, navigator) {
    'use strict';

    var ASKED_KEY = 'amanah_push_asked';
    var ENABLED_KEY = 'amanah_notify_enabled'; // вкл/выкл уведомлений ВНУТРИ приложения
    var SW_URL = './sw.js?v=63';
    var swReady = null;

    function t(key, fallback) {
        if (typeof window.T === 'function') return window.T(key, null, fallback);
        if (window.I18N && typeof window.I18N.t === 'function') return window.I18N.t(key, null, fallback);
        return fallback;
    }

    function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

    /* Системное разрешение (Notification.permission) браузер НЕ даёт отозвать из JS.
       Поэтому «выключить» = флаг приложения: мы просто перестаём показывать уведомления.
       По умолчанию включено; '0' — пользователь выключил в Настройках. */
    function isEnabled() { return lsGet(ENABLED_KEY) !== '0'; }
    function setEnabled(on) {
        lsSet(ENABLED_KEY, on ? '1' : '0');
        document.dispatchEvent(new CustomEvent('amanah:notifychange', { detail: { enabled: !!on } }));
        return !!on;
    }

    function supported() {
        return ('Notification' in window) && ('serviceWorker' in navigator);
    }

    /* ---------- Регистрация Service Worker ---------- */
    function registerSW() {
        if (!('serviceWorker' in navigator)) return Promise.resolve(null);
        if (swReady) return swReady;
        swReady = navigator.serviceWorker.register(SW_URL, { scope: './' })
            .then(function (reg) { return reg; })
            .catch(function (err) {
                console.warn('[AMANAH] Не удалось зарегистрировать Service Worker:', err);
                return null;
            });
        return swReady;
    }

    /* ---------- Запрос разрешения: строго один раз ---------- */
    function askPermissionOnce() {
        if (!supported()) return;
        if (lsGet(ASKED_KEY) === '1') return;
        if (Notification.permission !== 'default') {
            lsSet(ASKED_KEY, '1');
            return;
        }

        /* Браузеры показывают системное окно только по жесту пользователя,
           поэтому ловим первое касание/клавишу. Флаг ставим ДО запроса —
           окно больше никогда не появится. */
        var done = false;
        function onFirstGesture(event) {
            if (done) return;
            /* Кнопка в Настройках сама спросит разрешение — не перехватываем её жест */
            if (event && event.target && event.target.closest &&
                event.target.closest('#notify-toggle')) return;
            done = true;
            document.removeEventListener('pointerdown', onFirstGesture, true);
            document.removeEventListener('keydown', onFirstGesture, true);
            lsSet(ASKED_KEY, '1');
            try {
                var p = Notification.requestPermission();
                if (p && typeof p.then === 'function') {
                    p.then(function (result) {
                        if (result !== 'granted') {
                            console.info('[AMANAH] Уведомления не разрешены (', result,
                                '). Включить можно в настройках браузера или кнопкой в Настройках приложения.');
                        }
                    }).catch(function () { /* ignore */ });
                }
            } catch (e) { /* ignore */ }
        }
        document.addEventListener('pointerdown', onFirstGesture, true);
        document.addEventListener('keydown', onFirstGesture, true);
    }

    /* Повторный запрос из Настроек (если пользователь до этого отказал) */
    function requestAgain() {
        if (!supported()) return Promise.resolve('unsupported');
        if (Notification.permission === 'granted') return Promise.resolve('granted');
        lsSet(ASKED_KEY, '1');
        try {
            var p = Notification.requestPermission();
            return (p && typeof p.then === 'function') ? p : Promise.resolve(Notification.permission);
        } catch (e) {
            return Promise.resolve('denied');
        }
    }

    /* ---------- Показ системного уведомления ---------- */
    function notify(kind, payload) {
        /* Пользователь мог выключить уведомления переключателем в Настройках */
        if (!isEnabled()) return Promise.resolve(false);
        if (!supported() || Notification.permission !== 'granted') return Promise.resolve(false);
        var data = {
            title: payload.title,
            body: payload.body || '',
            tag: payload.tag || ('amanah-' + kind),
            url: payload.url,
            kind: kind,
            icon: './images/ico-192.jpg',
            badge: './images/ico-192.jpg'
        };

        return registerSW().then(function (reg) {
            if (reg) {
                var target = reg.active || reg.waiting || reg.installing;
                if (target) {
                    target.postMessage({ type: 'AMANAH_SHOW_NOTIFICATION', payload: data });
                    return true;
                }
            }
            /* Фолбэк, если SW недоступен */
            try {
                new Notification(data.title, {
                    body: data.body, icon: data.icon, tag: data.tag,
                    data: { url: data.url }
                });
                return true;
            } catch (e) {
                return false;
            }
        }).catch(function () { return false; });
    }

    /* ---------- Подписка на Firebase ---------- */
    var primed = false;
    var seenAnswers = {};
    var seenQuestions = {};

    function userEmail() {
        var FB = window.AmanahFirebase;
        if (!FB) return '';
        var u = FB.currentUser && FB.currentUser();
        return u && u.email ? String(u.email).toLowerCase() : '';
    }

    function iAmAdmin() {
        var FB = window.AmanahFirebase;
        var email = userEmail();
        if (!email || !FB || typeof FB.isAdmin !== 'function') return false;
        try { return FB.isAdmin(email); } catch (e) { return false; }
    }

    function onQuestions(list) {
        var FB = window.AmanahFirebase;
        if (!FB) return;

        var myIds = (typeof FB.myIds === 'function') ? FB.myIds() : [];
        var nowAnswers = {}, nowQuestions = {};
        var answered = FB.STATUS_ANSWERED || 'Отвечено';

        (list || []).forEach(function (q) {
            if (!q || !q.key) return;
            nowQuestions[q.key] = true;
            if (q.status === answered || q.answer) nowAnswers[q.key] = true;
        });

        /* Первый снимок — существующие данные, это не «новое событие». */
        if (!primed) {
            primed = true;
            seenAnswers = nowAnswers;
            seenQuestions = nowQuestions;
            return;
        }

        var admin = iAmAdmin();

        (list || []).forEach(function (q) {
            var mine = myIds.indexOf(String(q.userId || '')) >= 0;

            /* 1) Ответ на мой вопрос */
            if (mine && nowAnswers[q.key] && !seenAnswers[q.key]) {
                notify('answer', {
                    title: t('notify.answer.title', 'Вам пришел ответ на вопрос!'),
                    body: t('notify.answer.body', 'Откройте, чтобы прочитать ответ специалиста.'),
                    tag: 'amanah-answer-' + q.key,
                    url: './qa.html#qa-history'
                });
            }

            /* 2) Новый вопрос -> всем админам (кроме собственных вопросов) */
            if (admin && !seenQuestions[q.key] && !mine) {
                notify('admin', {
                    title: t('notify.admin.title', 'Новый вопрос от пользователя!'),
                    body: t('notify.admin.body', 'Откройте админ-панель, чтобы ответить.'),
                    tag: 'amanah-admin-' + q.key,
                    url: './admin.html'
                });
            }
        });

        seenAnswers = nowAnswers;
        seenQuestions = nowQuestions;
    }

    function startListening() {
        var FB = window.AmanahFirebase;
        if (!FB) return;
        if (typeof FB.watchAdmins === 'function') {
            /* наполняем кэш admins, чтобы iAmAdmin() работал */
            try { FB.watchAdmins(function () {}); } catch (e) { /* ignore */ }
        }
        if (typeof FB.watchQuestions === 'function') {
            try {
                FB.watchQuestions(onQuestions, function () { /* нет сети — молчим */ })
                    .catch(function () { /* ignore */ });
            } catch (e) { /* ignore */ }
        }
    }

    /* ---------- Переключатель в Настройках (вкл / выкл) ---------- */
    function bindSettingsToggle() {
        var btn = document.getElementById('notify-toggle');
        var label = document.getElementById('notify-state-label');
        var hint = document.getElementById('notify-hint');
        if (!btn) return;

        function refresh() {
            var perm = supported() ? Notification.permission : 'unsupported';
            var granted = perm === 'granted';
            var on = isEnabled() && granted;
            btn.classList.toggle('is-on', on);
            btn.setAttribute('aria-checked', on ? 'true' : 'false');
            if (label) {
                label.textContent = on
                    ? t('settings.notify.on', 'Включены')
                    : t('settings.notify.off', 'Выключены');
            }
            if (hint) {
                hint.textContent = (perm === 'denied')
                    ? t('settings.notify.blocked', 'Уведомления запрещены. Разрешите их в настройках браузера для этого сайта.')
                    : t('settings.notify.hint',
                        'Системное разрешение остаётся в браузере; переключатель управляет уведомлениями внутри приложения.');
            }
        }

        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            if (Notification.permission === 'denied') {
                window.alert(t('settings.notify.blocked',
                    'Уведомления запрещены. Разрешите их в настройках браузера для этого сайта.'));
                refresh();
                return;
            }

            /* Уже включено -> выключаем (флаг приложения) */
            if (isEnabled() && Notification.permission === 'granted') {
                setEnabled(false);
                refresh();
                return;
            }

            /* Выключено / ещё нет разрешения -> включаем */
            requestAgain().then(function (result) {
                if (result === 'granted') setEnabled(true);
                refresh();
            }).catch(refresh);
        });

        refresh();
        document.addEventListener('amanah:languagechange', refresh);
        document.addEventListener('amanah:notifychange', refresh);
    }

    function init() {
        if (!supported()) {
            var b = document.getElementById('notify-toggle');
            if (b) b.hidden = true;
            return;
        }
        registerSW();
        askPermissionOnce();
        bindSettingsToggle();
        startListening();
    }

    window.AmanahNotify = {
        notify: notify,
        requestAgain: requestAgain,
        isEnabled: isEnabled,
        setEnabled: setEnabled,
        permission: function () {
            return supported() ? Notification.permission : 'unsupported';
        },
        isAsked: function () { return lsGet(ASKED_KEY) === '1'; }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document, navigator);
