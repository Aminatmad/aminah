/* ============================================================
   AMANAH · «Вопрос-Ответ» (Premium)
   - вопросы сохраняются в Firebase Realtime Database: questions/
   - живая подписка on('value'): ответ администратора появляется мгновенно
   - localStorage — офлайн-кэш (если сеть/SDK недоступны)
   - Premium-гейт, локализация qa.*, RTL — как раньше
   ============================================================ */
(function (window, document) {
    'use strict';

    var PREFIX = 'amanah_qa_';
    var DEMO_KEY = 'amanah_premium_demo';
    var MIN_LEN = 10;
    var MAX_LEN = 1000;

    var remoteItems = [];      // ВСЕ вопросы из Firebase; фильтруем при отрисовке
    var firebaseReady = false;
    var firebaseSubscribed = false;
    var accessReady = false;   // проверка Auth + Premium завершена (нет мигания)

    /* ---------- Утилиты ---------- */
    function t(key, vars, fallback) {
        if (typeof window.T === 'function') return window.T(key, vars, fallback);
        if (window.I18N && typeof window.I18N.t === 'function') return window.I18N.t(key, vars, fallback);
        return fallback != null ? fallback : key;
    }

    function lang() {
        return (window.I18N && typeof window.I18N.getLang === 'function')
            ? window.I18N.getLang() : 'ru';
    }

    function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

    function $(id) { return document.getElementById(id); }

    function toast(msg, type) {
        if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function activeUid() {
        var FB = window.AmanahFirebase;
        if (FB && typeof FB.identity === 'function') {
            try { return FB.identity().uid; } catch (e) { /* ignore */ }
        }
        try {
            if (typeof window.getActiveUid === 'function') {
                var uid = window.getActiveUid();
                if (uid) return String(uid);
            }
        } catch (e) { /* ignore */ }
        try {
            if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) {
                return String(currentUser.uid);
            }
        } catch (e) { /* ignore */ }
        return lsGet('amanah_qa_uid') || 'guest';
    }

    function storeKey() { return PREFIX + activeUid(); }

    /* «Вошёл в профиль» = реальный аккаунт, а не просто анонимный
       токен Firebase (он нужен лишь для доступа к RTDB). */
    function isLoggedIn() {
        var FB = window.AmanahFirebase;
        if (FB && typeof FB.isRealAccount === 'function') {
            try { return FB.isRealAccount(); } catch (e) { return false; }
        }
        if (FB && typeof FB.currentUser === 'function') {
            try { return !!FB.currentUser(); } catch (e) { return false; }
        }
        try {
            if (typeof currentUser !== 'undefined' && currentUser) return true;
        } catch (e) { /* ignore */ }
        return false;
    }

    function hasPro() {
        if (typeof window.isPro === 'function' && window.isPro()) return true;
        if (lsGet(DEMO_KEY) === 'true') return true;
        if (window.Premium && typeof window.Premium.hasPro === 'function' && window.Premium.hasPro()) return true;
        var uid = activeUid();
        return uid !== 'guest' && lsGet('amanah_pro_' + uid) === 'true';
    }

    function readItems() {
        var raw = lsGet(storeKey());
        if (raw == null) return [];
        try {
            var arr = JSON.parse(raw);
            if (!Array.isArray(arr)) return [];
            /* Старые демо-вопросы (с готовым «автоответом») больше не показываем */
            return arr.filter(function (i) { return i && !i.demo; });
        } catch (e) { return []; }
    }

    function writeItems(items) { lsSet(storeKey(), JSON.stringify(items)); }

    function fmtDate(ts) {
        var map = { ru: 'ru-RU', en: 'en-GB', ar: 'ar-EG' };
        try {
            return new Intl.DateTimeFormat(map[lang()] || 'ru-RU', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            }).format(new Date(ts));
        } catch (e) {
            return new Date(ts).toLocaleString();
        }
    }

    /* ---------- Firebase ---------- */
    function fbItemToUi(q) {
        return {
            id: 'fb-' + q.key,
            fbKey: q.key,
            text: q.text || '',
            createdAt: q.createdAt || Date.now(),
            status: (q.status === 'Отвечено' || q.answer) ? 'answered' : 'pending',
            answer: q.answer || '',
            answeredAt: q.answeredAt || null,
            remote: true
        };
    }

    function displayItems() {
        var FB = window.AmanahFirebase;
        var ids = (FB && typeof FB.myIds === 'function') ? FB.myIds() : [];
        var local = readItems() || [];
        var out = [];
        var remoteKeys = {};

        remoteItems
            .filter(function (q) { return ids.indexOf(String(q.userId || '')) >= 0; })
            .map(fbItemToUi)
            .forEach(function (r) {
                if (r.fbKey) remoteKeys[r.fbKey] = true;
                out.push(r);
            });

        local.forEach(function (i) {
            /* Если Firebase уже вернул этот вопрос — локальную копию не дублируем */
            if (i.fbKey && remoteKeys[i.fbKey]) return;
            out.push(i);
        });

        return out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    }

    function subscribeFirebase() {
        var FB = window.AmanahFirebase;
        if (firebaseSubscribed || !FB || typeof FB.watchQuestions !== 'function' || !$('qa-page')) return;
        firebaseSubscribed = true;

        FB.watchQuestions(function (list) {
            /* Храним все вопросы; фильтр по myIds() применяется в displayItems(),
               поэтому смена аккаунта не требует повторной подписки */
            remoteItems = list.slice();
            firebaseReady = true;
            renderList();
        }, function () {
            firebaseReady = false;
            renderList();
        }).catch(function () {
            /* Firebase недоступен — работаем на локальном кэше */
            firebaseReady = false;
            renderList();
        });
    }

    /* ---------- Иконки ---------- */
    var ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
    var ICON_BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10.5 5.2 8.2 4.6 5 4.6v13c3.2 0 5.5.6 7 1.9 1.5-1.3 3.8-1.9 7-1.9v-13c-3.2 0-5.5.6-7 1.9z"/><path d="M12 6.5v13"/></svg>';
    var ICON_EMPTY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.3 9.3 0 0 1-3.6-.6L3 21l1.7-4.9A8.2 8.2 0 0 1 4 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 8 8.4z"/><path d="M8.5 11.5h7"/></svg>';

    /* ---------- Отрисовка списка ---------- */
    function itemHtml(it) {
        var answered = it.status === 'answered';
        var text = it.demo ? t(it.textKey, null, it.textKey) : (it.text || '');
        var answer = answered
            ? (it.answerKey ? t(it.answerKey, null, it.answerKey) : (it.answer || ''))
            : '';
        var chip = answered
            ? '<span class="qa-chip qa-chip--answered">' + ICON_CHECK + esc(t('qa.status.answered', null, 'Ответ получен')) + '</span>'
            : '<span class="qa-chip qa-chip--pending">' + ICON_CLOCK + esc(t('qa.status.pending', null, 'В обработке')) + '</span>';
        var demoTag = it.demo
            ? '<span class="qa-item__demo">' + esc(t('qa.demoTag', null, 'Пример')) + '</span>'
            : '';
        var answerBlock = answered ? [
            '<div class="qa-answer">',
                '<div class="qa-answer__head">',
                    '<span class="qa-answer__avatar" aria-hidden="true">' + ICON_BOOK + '</span>',
                    '<span class="qa-answer__who">',
                        '<strong class="qa-answer__name">' + esc(t('qa.answerLabel', null, 'Ответ специалиста')) + '</strong>',
                        '<span class="qa-answer__role">' + esc(fmtDate(it.answeredAt || it.createdAt || Date.now())) + '</span>',
                    '</span>',
                '</div>',
                '<p class="qa-answer__body" dir="auto">' + esc(answer) + '</p>',
            '</div>'
        ].join('') : '';

        return [
            '<article class="qa-item ' + (answered ? 'qa-item--answered' : 'qa-item--pending') + '" data-qa-id="' + esc(it.id) + '">',
                '<div class="qa-item__top">',
                    '<span class="qa-item__date">' + esc(fmtDate(it.createdAt || Date.now())) + demoTag + '</span>',
                    chip,
                '</div>',
                '<p class="qa-item__label">' + esc(t('qa.questionLabel', null, 'Вопрос')) + '</p>',
                '<p class="qa-item__question" dir="auto">' + esc(text) + '</p>',
                answerBlock,
            '</article>'
        ].join('');
    }

    function renderList() {
        var list = $('qa-list');
        if (!list) return;
        var items = displayItems();
        var count = $('qa-count');
        if (count) count.textContent = String(items.length);

        if (!items.length) {
            list.innerHTML = [
                '<div class="qa-empty">',
                    '<div class="qa-empty__icon">' + ICON_EMPTY + '</div>',
                    '<h3>' + esc(t('qa.emptyTitle', null, 'Здесь пока нет вопросов')) + '</h3>',
                    '<p>' + esc(t('qa.emptyDesc', null, 'Задайте первый вопрос — он появится в этом списке вместе с ответом.')) + '</p>',
                '</div>'
            ].join('');
            return;
        }
        list.innerHTML = items.map(itemHtml).join('');
    }

    function updateCounter() {
        var input = $('qa-input');
        var counter = $('qa-counter');
        if (input && counter) counter.textContent = input.value.length + ' / ' + MAX_LEN;
    }

    function updateAriaDir() {
        var input = $('qa-input');
        if (!input) return;
        var l = lang();
        input.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
        input.style.textAlign = l === 'ar' ? 'right' : 'left';
    }

    /* ---------- Отправка вопроса в Firebase (questions/) ---------- */
    function send() {
        var input = $('qa-input');
        if (!input) return;
        var text = (input.value || '').trim();

        /* Сначала проверяем авторизацию — без входа вопрос не сохраняется */
        if (!isLoggedIn()) {
            toast(t('qa.signin.required', null, 'Войдите в профиль, чтобы отправить вопрос'), 'error');
            renderGate();
            return;
        }

        if (!text) {
            toast(t('qa.validation.empty', null, 'Напишите вопрос перед отправкой'), 'error');
            input.focus();
            return;
        }
        if (text.length < MIN_LEN) {
            toast(t('qa.validation.short', null, 'Добавьте немного подробностей — минимум 10 символов'), 'error');
            input.focus();
            return;
        }
        if (text.length > MAX_LEN) text = text.slice(0, MAX_LEN);

        /* 1. Сразу показываем вопрос локально (офлайн-кэш) */
        var item = {
            id: 'q-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
            text: text,
            createdAt: Date.now(),
            status: 'pending',
            answer: '',
            local: true
        };
        var items = readItems() || [];
        items.unshift(item);
        writeItems(items);

        input.value = '';
        updateCounter();
        renderList();
        toast(t('qa.toast.sent', null, 'Вопрос отправлен'), 'success');

        /* 2. Пишем в Firebase Realtime Database: questions/ */
        var FB = window.AmanahFirebase;
        if (!FB || typeof FB.submitQuestion !== 'function') return;

        FB.submitQuestion(text).then(function (result) {
            /* Привязываем локальную копию к ключу Firebase; подписка сама
               подменит её удалённой версией, когда придёт снимок */
            var current = readItems() || [];
            var updated = current.map(function (x) {
                if (x.id !== item.id) return x;
                x.fbKey = result.key;
                x.synced = true;
                return x;
            });
            writeItems(updated);
            renderList();
        }).catch(function (err) {
            if (err && (err.code === 'qa/not-authenticated' ||
                        err.code === 'NO_AUTH_TOKEN' ||
                        err.code === 'PERMISSION_DENIED')) {
                var rollback = (readItems() || []).filter(function (x) { return x.id !== item.id; });
                writeItems(rollback);
                renderList();
                toast(t('qa.signin.required', null, 'Войдите в профиль, чтобы отправить вопрос'), 'error');
                renderGate();
                return;
            }
            console.warn('Q&A: не удалось отправить вопрос в Firebase', err);
            /* Вопрос остаётся в localStorage — не теряется */
        });
    }

    /* ---------- Доступ: заглушка на qa.html ---------- */
    function enableDemo() {
        lsSet(DEMO_KEY, 'true');
        try { document.dispatchEvent(new CustomEvent('amanah:premiumchange')); } catch (e) { /* ignore */ }
        renderGate();
        toast(t('premium.activeTitle', null, 'Премиум активен'), 'success');
    }

    function renderGate() {
        var loading = $('qa-loading');
        var gate = $('qa-gate');
        var main = $('qa-main');
        var signin = $('qa-signin');
        if (!gate || !main) return;

        /* Пока идёт проверка — только индикатор, никаких промежуточных плашек. */
        if (!accessReady) {
            if (loading) loading.hidden = false;
            if (signin) signin.hidden = true;
            gate.hidden = true;
            main.hidden = true;
            return;
        }

        var logged = isLoggedIn();
        var pro = hasPro();

        /* 1) гость -> «войдите в профиль»;
           2) вошёл без Премиума -> «Оформите Премиум»;
           3) вошёл + Премиум -> сразу форма и вопросы, плашка с замком исчезает. */
        if (loading) loading.hidden = true;
        if (signin) signin.hidden = logged;
        gate.hidden = !logged || pro;       // гость и Премиум -> плашка скрыта
        main.hidden = !logged || !pro;

        renderList();
        subscribeFirebase();
        updateAriaDir();
    }

    /* Ждём готовности Auth/Premium, затем показываем ровно одно состояние. */
    function markAccessReady() {
        if (accessReady) return;
        accessReady = true;
        renderGate();
    }

    function initAccess() {
        var FB = window.AmanahFirebase;
        if (FB && typeof FB.ready === 'function') {
            FB.ready().then(markAccessReady).catch(markAccessReady);
        } else {
            markAccessReady();
        }
        /* Страховка: офлайн / медленный SDK — не держим спиннер вечно */
        setTimeout(markAccessReady, 2500);
    }

    /* ---------- Кнопка «Вопрос-Ответ» в профиле ---------- */
    function renderEntry() {
        var entries = document.querySelectorAll('[data-qa-entry]');
        if (!entries.length) return;
        var pro = hasPro();
        Array.prototype.forEach.call(entries, function (el) {
            el.classList.toggle('is-locked', !pro);
            el.classList.toggle('is-premium', pro);
            el.setAttribute('href', pro ? 'qa.html' : 'settings.html?premium=1&qa=locked');

            var desc = el.querySelector('[data-qa-desc]');
            var cta = el.querySelector('[data-qa-cta]');
            var badge = el.querySelector('[data-qa-badge]');
            var lock = el.querySelector('[data-qa-lock]');

            if (desc) desc.textContent = t(pro ? 'qa.entry.descPro' : 'qa.entry.descLocked');
            if (cta) cta.textContent = t(pro ? 'qa.entry.cta' : 'qa.entry.ctaLocked');
            if (badge) badge.textContent = t(pro ? 'qa.entry.badgePro' : 'qa.entry.badge');
            if (lock) {
                /* SVGElement не поддерживает свойство .hidden — ставим атрибут */
                if (pro) lock.setAttribute('hidden', '');
                else lock.removeAttribute('hidden');
            }
            el.setAttribute('aria-label', t('qa.entry.title') + ' — ' +
                (pro ? t('qa.entry.cta') : t('qa.lockedMsg')));
        });
    }

    /* ---------- Сообщение на экране тарифов (settings.html?qa=locked) ---------- */
    function renderGateNote() {
        if (!window.__qaLocked) return;
        var note = $('qa-gate-note');
        if (!note) return;
        if (hasPro()) return;
        note.hidden = false;
        toast(t('qa.lockedMsg', null, 'Задавать вопросы могут только премиум-пользователи'), 'error');
    }

    /* ---------- Прокрутка к «Мои вопросы» по клику на тост ---------- */
    function scrollToHistory() {
        var el = $('qa-history');
        if (!el) return;
        try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        catch (e) { el.scrollIntoView(); }
    }

    /* ---------- Инициализация ---------- */
    function initPage() {
        if (!$('qa-page')) return;
        document.title = t('page.qaTitle', null, 'AMANAH — Вопрос-Ответ');

        var sendBtn = $('qa-send');
        if (sendBtn) sendBtn.addEventListener('click', send);

        var input = $('qa-input');
        if (input) {
            input.addEventListener('input', updateCounter);
            input.addEventListener('keydown', function (e) {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); }
            });
        }

        var gateCta = $('qa-gate-cta');
        if (gateCta) gateCta.addEventListener('click', function () {
            window.location.href = 'settings.html?premium=1&qa=locked';
        });
        var gateDemo = $('qa-gate-demo');
        if (gateDemo) gateDemo.addEventListener('click', enableDemo);

        var signinBtn = $('qa-signin-btn');
        if (signinBtn) signinBtn.addEventListener('click', function () {
            window.location.href = 'profile.html?auth=1';
        });

        renderGate();
        initAccess();
        updateCounter();

        if (window.location.hash === '#qa-history') {
            setTimeout(scrollToHistory, 350);
        }
    }

    function bind() {
        document.addEventListener('amanah:languagechange', function () {
            if ($('qa-page')) {
                document.title = t('page.qaTitle', null, 'AMANAH — Вопрос-Ответ');
                updateAriaDir();
                renderList();
            }
            renderEntry();
        });
        document.addEventListener('amanah:premiumchange', function () {
            renderGate();
            renderEntry();
        });
        document.addEventListener('amanah:authchange', function () {
            markAccessReady();
            renderGate();
            renderEntry();
        });
        document.addEventListener('amanah:qaauthchange', function () {
            markAccessReady();
            renderGate();
            renderEntry();
            renderList();
        });
        document.addEventListener('amanah:qapermission', function () {
            toast(t('qa.permissionError', null, 'Нет доступа к базе данных. Проверьте авторизацию Firebase.'), 'error');
            renderGate();
        });
        /* Клик по тосту на этой же странице — плавно к «Мои вопросы» */
        window.addEventListener('hashchange', function () {
            if (window.location.hash === '#qa-history') scrollToHistory();
        });
    }

    function init() {
        bind();
        initPage();
        renderEntry();
        renderGateNote();
    }

    window.Qa = {
        send: send,
        render: renderGate,
        renderList: renderList,
        hasPro: hasPro,
        isLoggedIn: isLoggedIn,
        enableDemo: enableDemo,
        items: displayItems,
        storeKey: storeKey,
        firebaseReady: function () { return firebaseReady; },
        accessReady: function () { return accessReady; },
        markAccessReady: markAccessReady,
        scrollToHistory: scrollToHistory
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
