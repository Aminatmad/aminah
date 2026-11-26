/* ============================================================
   AMANAH · Админ-панель «Вопрос-Ответ»
   - доступ ТОЛЬКО по email из узла Firebase admins/
     (главный админ ziyojon06@gmail.com есть всегда и не удаляется)
   - список ВСЕХ вопросов из questions/ + ответы специалиста
   - блок «Управление администраторами» виден только главному админу
   ============================================================ */
(function (window, document) {
    'use strict';

    var MAX_LEN = 4000;
    var state = {
        list: [],            // вопросы
        admins: [],          // администраторы
        connected: false,
        saving: {},
        user: null,
        main: false,
        granted: false,
        started: false,
        ready: false,        // все проверки пройдены
        filter: 'all'        // 'all' | 'pending' | 'answered'
    };
    var checks = { firebase: false, auth: false, admins: false };

    var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

    function t(key, fallback) {
        if (typeof window.T === 'function') return window.T(key, null, fallback);
        if (window.I18N && typeof window.I18N.t === 'function') return window.I18N.t(key, null, fallback);
        return fallback;
    }

    function $(id) { return document.getElementById(id); }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function norm(email) { return String(email == null ? '' : email).trim().toLowerCase(); }

    function fmtDate(ts) {
        var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ru';
        var map = { ru: 'ru-RU', en: 'en-GB', ar: 'ar-EG' };
        try {
            return new Intl.DateTimeFormat(map[l] || 'ru-RU', {
                day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
            }).format(new Date(ts || Date.now()));
        } catch (e) { return new Date(ts || Date.now()).toLocaleString(); }
    }

    /* Локальный тост (на admin.html нет js/app.js с showToast) */
    function toast(msg, type) {
        var container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        var el = document.createElement('div');
        el.className = 'toast ' + (type || 'success');
        el.innerText = msg;
        container.appendChild(el);
        setTimeout(function () { el.classList.add('show'); }, 10);
        setTimeout(function () {
            el.classList.remove('show');
            setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
        }, 3000);
    }

    /* ---------- Доступ ---------- */
    function hideLoading() {
        var loading = $('admin-loading');
        if (loading) loading.hidden = true;
    }

    function deny(reasonKey) {
        var denied = $('admin-denied');
        var content = $('admin-content');
        var text = $('admin-denied-text');
        hideLoading();
        if (text) text.textContent = t(reasonKey, t('admin.denied.desc', 'Доступ запрещен'));
        if (denied) denied.hidden = false;
        if (content) content.hidden = true;
        state.granted = false;
    }

    function grant() {
        var denied = $('admin-denied');
        var content = $('admin-content');
        hideLoading();
        if (denied) denied.hidden = true;
        if (content) content.hidden = false;
        state.granted = true;
        startFirebase();
        renderManage();
    }

    /* ВСЕ проверки должны завершиться ДО показа результата: иначе на долю
       секунды мелькает «Войдите в аккаунт» / «Доступ запрещен». */
    function finishChecks() {
        if (state.ready) return;
        if (!checks.firebase || !checks.auth || !checks.admins) return;
        state.ready = true;
        hideLoading();
        evaluate();
    }

    function evaluate() {
        if (!state.ready) return;
        var FB = window.AmanahFirebase;
        if (!FB) { deny('admin.denied.notLoggedIn'); return; }

        /* FB.currentUser() — Auth проекта Q&A, с фолбэком на логин профиля */
        var user = state.user || FB.currentUser();
        if (!user || !user.email) { deny('admin.denied.notLoggedIn'); return; }

        var email = norm(user.email);
        if (!FB.isAdmin(email)) { deny('admin.denied.desc'); return; }

        state.main = FB.isMainAdmin(email);
        if (!state.granted) grant();
        else renderManage();
    }

    /* Требование 4: на админ-странице явно ждём готовности Auth+Database
       (ready() гарантирует токен ДО подключения слушателей RTDB) и показываем,
       что токен действительно передан в Firebase. */
    function renderAuthState() {
        var FB = window.AmanahFirebase;
        var el = $('admin-auth-state');
        if (!el || !FB || typeof FB.authState !== 'function') return;
        var s = FB.authState();
        var label = t('admin.auth.label', 'Авторизация');
        if (!s.authenticated) {
            el.textContent = label + ': ' + t('admin.auth.none', 'Нет токена');
            el.classList.add('is-error');
            return;
        }
        el.classList.remove('is-error');
        el.textContent = label + ': ' +
            (s.anonymous ? t('admin.auth.anonymous', 'анонимно') :
                (s.email || t('admin.auth.ok', 'токен передан')));
    }

    function checkAccess() {
        var FB = window.AmanahFirebase;
        if (!FB) {
            checks.firebase = checks.auth = checks.admins = true;
            finishChecks();
            return;
        }

        /* 1) Firebase Auth + RTDB готовы */
        if (typeof FB.ready === 'function') {
            FB.ready().then(function () {
                renderAuthState();
                checks.firebase = true;
                finishChecks();
            }).catch(function () {
                checks.firebase = true;
                finishChecks();
            });
        } else { checks.firebase = true; }

        /* 2) Состояние входа (анонимный токен годится для RTDB, но не для админки) */
        if (typeof FB.onAuth === 'function') {
            FB.onAuth(function (user) {
                state.user = user && !user.isAnonymous && user.email ? user : null;
                renderAuthState();
                checks.auth = true;
                finishChecks();
            }).catch(function () { checks.auth = true; finishChecks(); });
        } else { checks.auth = true; }

        /* 3) Первый снимок списка админов */
        if (typeof FB.watchAdmins === 'function') {
            FB.watchAdmins(function (list) {
                state.admins = list || [];
                renderManage(state.admins);
                checks.admins = true;
                finishChecks();
            });
        } else { checks.admins = true; }

        document.addEventListener('amanah:qaauthchange', function () { renderAuthState(); evaluate(); });
        document.addEventListener('amanah:adminschange', evaluate);
        document.addEventListener('amanah:authchange', evaluate);
        document.addEventListener('amanah:qapermission', function (e) {
            setConnection(false, e && e.detail ? e.detail.error : null);
        });

        renderAuthState();
        finishChecks();
        /* Страховка от офлайна: не держим спиннер вечно */
        setTimeout(function () {
            checks.firebase = checks.auth = checks.admins = true;
            finishChecks();
        }, 3000);
    }

    /* ---------- Подключение к Firebase ---------- */
    function setConnection(ok, err) {
        state.connected = ok;
        var el = $('admin-connection');
        if (!el) return;
        el.classList.toggle('is-error', !ok);
        var text = el.querySelector('[data-admin-conn-text]');
        if (!text) return;
        if (ok) {
            text.textContent = t('admin.connection.ok', 'Подключено к базе данных');
        } else if (err && (err.code === 'NO_AUTH_TOKEN' || err.code === 'PERMISSION_DENIED')) {
            text.textContent = t('admin.connection.noAuth', 'Нет токена авторизации Firebase');
        } else {
            text.textContent = t('admin.connection.error', 'Нет соединения с базой данных');
        }
    }

    function startFirebase() {
        if (state.started) return;
        state.started = true;
        var FB = window.AmanahFirebase;
        if (!FB) { setConnection(false); render(); return; }

        FB.watchQuestions(function (list) {
            setConnection(true);
            state.list = list;
            renderAuthState();
            render();
        }, function (err) {
            setConnection(false, err);
            render();
        }).catch(function (err) {
            setConnection(false, err);
            render();
        });
    }

    /* ---------- Управление администраторами ---------- */
    function adminRowHtml(a) {
        return [
            '<div class="admin-admin">',
                '<span class="admin-admin__avatar">' + esc(String(a.email || '?').charAt(0)) + '</span>',
                '<span class="admin-admin__email">' + esc(a.email) + '</span>',
                a.main ? '<span class="admin-admin__badge">' + esc(t('admin.manage.mainBadge', 'Главный админ')) + '</span>' : '',
                a.main ? '' :
                    '<button class="admin-admin__remove" type="button" ' +
                        'data-remove-key="' + esc(a.key) + '" data-remove-email="' + esc(a.email) + '" ' +
                        'aria-label="' + esc(t('admin.manage.remove', 'Удалить')) + '">' + ICON_X + '</button>',
            '</div>'
        ].join('');
    }

    function renderManage(admins) {
        var block = $('admin-manage');
        if (!block) return;
        block.hidden = !state.main;
        if (!state.main) return;

        var FB = window.AmanahFirebase;
        var list = admins || (FB && typeof FB.adminList === 'function' ? FB.adminList() : state.admins);
        var holder = $('admin-admins-list');
        if (!holder) return;

        holder.innerHTML = list.length ? list.map(adminRowHtml).join('') :
            '<p class="admin-admins__empty">' + esc(t('admin.manage.empty', 'Пока только главный администратор')) + '</p>';
        applyPlaceholders();
    }

    function submitAdd() {
        var FB = window.AmanahFirebase;
        var input = $('admin-new-email');
        var btn = $('admin-add-btn');
        if (!FB || !input || !btn) return;

        var email = String(input.value || '').trim();
        if (!FB.validEmail(email)) {
            toast(t('admin.manage.invalidEmail', 'Введите корректный email'), 'error');
            input.focus();
            return;
        }

        var original = btn.textContent;
        btn.disabled = true;
        btn.textContent = t('admin.item.saving', 'Сохраняем…');

        FB.addAdmin(email).then(function () {
            btn.disabled = false;
            btn.textContent = original;
            input.value = '';
            toast(t('admin.manage.added', 'Администратор добавлен'), 'success');
            /* Список обновится через подписку admins/ */
        }).catch(function (err) {
            btn.disabled = false;
            btn.textContent = original;
            if (err && err.code === 'qa/duplicate-admin') {
                toast(t('admin.manage.duplicate', 'Этот email уже в списке'), 'error');
            } else if (err && err.code === 'qa/invalid-email') {
                toast(t('admin.manage.invalidEmail', 'Введите корректный email'), 'error');
            } else if (err && (err.code === 'PERMISSION_DENIED' || err.code === 'NO_AUTH_TOKEN')) {
                toast(t('admin.manage.permissionError', 'Нет прав на запись в admins. Проверьте правила базы и авторизацию.'), 'error');
            } else {
                toast(t('admin.manage.error', 'Не удалось обновить список'), 'error');
            }
        });
    }

    function submitRemove(btn) {
        var FB = window.AmanahFirebase;
        if (!FB) return;
        var key = btn.getAttribute('data-remove-key');
        var email = btn.getAttribute('data-remove-email');
        if (FB.isMainAdmin(email)) {
            toast(t('admin.manage.cannotRemoveMain', 'Главного администратора нельзя удалить'), 'error');
            return;
        }
        FB.removeAdmin(key, email).then(function () {
            toast(t('admin.manage.removed', 'Администратор удалён'), 'success');
        }).catch(function (err) {
            if (err && (err.code === 'PERMISSION_DENIED' || err.code === 'NO_AUTH_TOKEN')) {
                toast(t('admin.manage.permissionError', 'Нет прав на запись в admins. Проверьте правила базы и авторизацию.'), 'error');
            } else {
                toast(t('admin.manage.error', 'Не удалось обновить список'), 'error');
            }
        });
    }

    /* ---------- Отрисовка вопросов ---------- */
    function statsHtml(list) {
        var pending = 0, answered = 0;
        list.forEach(function (q) {
            if (q.status === 'Отвечено' || q.answer) answered++; else pending++;
        });
        var items = [
            { n: list.length, label: t('admin.stat.all', 'Всего'), cls: 'all' },
            { n: pending, label: t('admin.stat.pending', 'В обработке'), cls: 'pending' },
            { n: answered, label: t('admin.stat.answered', 'Отвечено'), cls: 'answered' }
        ];
        return items.map(function (i) {
            var active = state.filter === i.cls;
            return '<button type="button" class="admin-stat admin-stat--' + i.cls +
                (active ? ' is-active' : '') + '" data-filter="' + i.cls +
                '" aria-pressed="' + active + '">' +
                '<strong>' + i.n + '</strong><span>' + esc(i.label) + '</span></button>';
        }).join('');
    }

    function itemHtml(q) {
        var answered = q.status === 'Отвечено' || !!q.answer;
        var statusText = answered
            ? t('admin.status.answered', 'Отвечено')
            : t('admin.status.pending', 'В обработке');
        var name = q.userName || t('admin.item.guest', 'Гость');
        var email = q.email || q.userEmail || '';
        var meta = email ? ' · ' + esc(email) : '';
        var answerBlock = answered ? [
            '<div class="admin-q__answer">',
                '<span class="admin-q__answer-label">' + esc(t('admin.item.answerLabel', 'Ответ специалиста')) + '</span>',
                '<p dir="auto">' + esc(q.answer || '') + '</p>',
            '</div>'
        ].join('') : '';

        return [
            '<article class="admin-q ' + (answered ? 'admin-q--answered' : 'admin-q--pending') + '" data-admin-key="' + esc(q.key) + '">',
                '<div class="admin-q__top">',
                    '<span class="admin-chip ' + (answered ? 'admin-chip--answered' : 'admin-chip--pending') + '">' + esc(statusText) + '</span>',
                    '<span class="admin-q__date">' + esc(fmtDate(q.createdAt)) + '</span>',
                '</div>',
                '<div class="admin-q__meta">',
                    '<span class="admin-q__meta-label">' + esc(t('admin.item.user', 'Пользователь')) + ':</span> ',
                    '<strong>' + esc(name) + '</strong>' + meta,
                '</div>',
                '<p class="admin-q__label">' + esc(t('admin.item.questionLabel', 'Вопрос')) + '</p>',
                '<p class="admin-q__text" dir="auto">' + esc(q.text || '') + '</p>',
                answerBlock,
                '<div class="admin-q__form">',
                    '<label class="admin-q__form-label">' + esc(t('admin.item.yourAnswer', 'Ваш ответ')) + '</label>',
                    '<textarea class="admin-q__textarea" rows="3" maxlength="' + MAX_LEN + '" ',
                        'data-i18n-placeholder="admin.item.placeholder" ',
                        'placeholder="Напишите ответ…" dir="auto">' + esc(answered ? (q.answer || '') : '') + '</textarea>',
                    '<button class="admin-q__btn" type="button" data-admin-answer="' + esc(q.key) + '">',
                        esc(t('admin.item.answerBtn', 'Ответить')),
                    '</button>',
                '</div>',
            '</article>'
        ].join('');
    }

    function render() {
        var list = $('admin-list');
        if (!list) return;

        var stats = $('admin-stats');
        if (stats) stats.innerHTML = statsHtml(state.list);

        var sorted = state.list.slice()
            .filter(function (q) {
                var answered = q.status === 'Отвечено' || !!q.answer;
                if (state.filter === 'pending') return !answered;
                if (state.filter === 'answered') return answered;
                return true;
            })
            .sort(function (a, b) {
                return (b.createdAt || 0) - (a.createdAt || 0);
            });

        if (!sorted.length) {
            list.innerHTML = [
                '<div class="admin-empty">',
                    '<h3>' + esc(t('admin.item.empty', 'Вопросов пока нет')) + '</h3>',
                    '<p>' + esc(t('admin.item.emptyDesc', 'Как только пользователь задаст вопрос, он появится здесь.')) + '</p>',
                '</div>'
            ].join('');
            return;
        }
        list.innerHTML = sorted.map(itemHtml).join('');
        applyPlaceholders();
    }

    function applyPlaceholders() {
        if (!window.I18N || typeof window.I18N.apply !== 'function') return;
        try { window.I18N.apply(document.getElementById('admin-page')); } catch (e) { /* ignore */ }
    }

    /* ---------- Ответ на вопрос ---------- */
    function submitAnswer(btn) {
        var key = btn.getAttribute('data-admin-answer');
        if (!key || state.saving[key]) return;
        var card = btn.closest ? btn.closest('.admin-q') : null;
        var area = card ? card.querySelector('.admin-q__textarea') : null;
        var text = area ? (area.value || '').trim() : '';

        if (!text) {
            toast(t('admin.item.needAnswer', 'Напишите ответ перед отправкой'), 'error');
            if (area) area.focus();
            return;
        }

        var FB = window.AmanahFirebase;
        if (!FB) { toast(t('admin.item.error', 'Не удалось сохранить ответ'), 'error'); return; }

        state.saving[key] = true;
        var original = btn.textContent;
        btn.disabled = true;
        btn.textContent = t('admin.item.saving', 'Сохраняем…');

        FB.answerQuestion(key, text).then(function () {
            delete state.saving[key];
            btn.disabled = false;
            btn.textContent = original;
            toast(t('admin.item.saved', 'Ответ сохранён'), 'success');
        }).catch(function (err) {
            delete state.saving[key];
            btn.disabled = false;
            btn.textContent = original;
            console.warn('Admin: не удалось сохранить ответ', err);
            toast(t('admin.item.error', 'Не удалось сохранить ответ'), 'error');
        });
    }

    /* ---------- Привязка ---------- */
    function bind() {
        var list = $('admin-list');
        if (list) {
            list.addEventListener('click', function (e) {
                var btn = e.target.closest ? e.target.closest('[data-admin-answer]') : null;
                if (btn) submitAnswer(btn);
            });
        }

        var loginBtn = $('admin-login-btn');
        if (loginBtn) loginBtn.addEventListener('click', function () {
            window.location.href = 'profile.html?auth=1';
        });

        var stats = $('admin-stats');
        if (stats) {
            stats.addEventListener('click', function (e) {
                var btn = e.target.closest ? e.target.closest('[data-filter]') : null;
                if (!btn) return;
                var f = btn.getAttribute('data-filter');
                if (['all', 'pending', 'answered'].indexOf(f) < 0) return;
                state.filter = f;
                render();
            });
        }

        var addBtn = $('admin-add-btn');
        if (addBtn) addBtn.addEventListener('click', submitAdd);
        var emailInput = $('admin-new-email');
        if (emailInput) emailInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && addBtn) addBtn.click();
        });

        var adminsList = $('admin-admins-list');
        if (adminsList) adminsList.addEventListener('click', function (e) {
            var btn = e.target.closest ? e.target.closest('[data-remove-key]') : null;
            if (btn) submitRemove(btn);
        });

        document.addEventListener('amanah:languagechange', function () {
            render();
            renderManage(state.admins);
            renderAuthState();
        });
    }

    function init() {
        bind();
        checkAccess();
    }

    window.Admin = {
        render: render,
        renderManage: renderManage,
        list: function () { return state.list.slice(); },
        admins: function () { return state.admins.slice(); },
        connected: function () { return state.connected; },
        isMain: function () { return state.main; },
        granted: function () { return state.granted; }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
