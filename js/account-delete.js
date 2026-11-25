/* ============================================================
   AMANAH · удаление аккаунта (Настройки и «Удалить профиль»)
   - красивое окно подтверждения вместо системного confirm()
   - кнопка удаления видна ВСЕГДА, без мигания/скрытия после загрузки
   - localStorage.clear() + deleteUser() в ОБОИХ Firebase-приложениях
     ([DEFAULT] — профиль/прогресс, amanahQA — вопросы)
   - чистим документ прогресса users/{uid} в Firestore
   - НЕ трогаем чужие вопросы, admins/ и главного админа
   - авторизацию (вход/регистрацию) не меняем: при
     auth/requires-recent-login просто просим войти заново
   ============================================================ */
(function (window, document) {
    'use strict';

    var busy = false;

    function t(key, fallback) {
        if (typeof window.T === 'function') return window.T(key, null, fallback);
        return fallback;
    }
    function $(id) { return document.getElementById(id); }
    function toast(msg, kind) {
        if (typeof window.showToast === 'function') window.showToast(msg, kind || 'error');
        else window.alert(msg);
    }

    function mainAdminEmail() {
        var FB = window.AmanahFirebase;
        return FB && FB.MAIN_ADMIN ? String(FB.MAIN_ADMIN).toLowerCase() : '';
    }

    function emailOf(u) { return u && u.email ? String(u.email).toLowerCase() : ''; }

    /* Главного админа удалять нельзя (договорённость прошлых апдейтов) */
    function isProtected() {
        var FB = window.AmanahFirebase;
        var main = mainAdminEmail();
        if (!main) return false;
        var candidates = [];
        if (typeof window.currentUser !== 'undefined' && window.currentUser) candidates.push(window.currentUser);
        if (FB && typeof FB.currentUser === 'function') {
            try { candidates.push(FB.currentUser()); } catch (e) { /* ignore */ }
        }
        try {
            if (window.firebase && window.firebase.auth && window.firebase.auth().currentUser) {
                candidates.push(window.firebase.auth().currentUser);
            }
        } catch (e) { /* SDK ещё не загружен */ }
        return candidates.some(function (u) { return emailOf(u) === main; });
    }

    /* Кнопка удаления ВСЕГДА видна (не мигает и не исчезает).
       Раньше здесь скрывали её для главного админа ПОСЛЕ отрисовки —
       из-за этого она на долю секунды появлялась и пропадала.
       Защита MAIN_ADMIN теперь проверяется в doDelete() при нажатии. */
    function ensureAlwaysVisible() {
        var btn = $('delete-account-btn');
        if (btn && btn.hidden) btn.hidden = false;
    }

    /* ---------- Окно подтверждения ---------- */
    function openConfirm() {
        var m = $('delete-confirm-modal');
        if (!m) return;
        m.classList.add('active');
        var cancel = $('delete-cancel-btn');
        if (cancel) cancel.focus();
    }

    function closeConfirm() {
        var m = $('delete-confirm-modal');
        if (m) m.classList.remove('active');
    }

    function setBusy(on) {
        busy = on;
        var btn = $('delete-confirm-btn');
        if (!btn) return;
        btn.disabled = on;
        btn.classList.toggle('is-busy', on);
        btn.textContent = on
            ? t('settings.delete.deleting', 'Удаляем…')
            : t('settings.delete.confirm', 'Да, удалить аккаунт');
    }

    /* ---------- Удаление пользователя в одном приложении ---------- */
    function deleteUserOf(user) {
        if (!user || typeof user.delete !== 'function') return Promise.resolve(false);
        /* compat v8: user.delete() — тот же deleteUser() из модульного SDK */
        return Promise.resolve(user.delete()).then(function () { return true; })
            .catch(function (err) {
                var code = err && err.code;
                if (code === 'auth/requires-recent-login') throw err;
                /* Анонимный/уже удалённый — не считаем ошибкой */
                console.warn('[AMANAH] deleteUser:', code || err);
                return false;
            });
    }

    function wipeFirestore(uid) {
        if (!uid) return Promise.resolve();
        try {
            if (!window.firebase || !window.firebase.firestore) return Promise.resolve();
            return window.firebase.firestore().collection('users').doc(uid).delete()
                .catch(function (e) { console.warn('[AMANAH] Firestore cleanup:', e); });
        } catch (e) { return Promise.resolve(); }
    }

    function withDefaultAuth(fn) {
        /* withFirebase() из app.js сам догрузит Firebase SDK при необходимости */
        if (typeof window.withFirebase === 'function') {
            return new Promise(function (resolve, reject) {
                window.withFirebase(function () {
                    try { resolve(fn()); } catch (e) { reject(e); }
                });
            });
        }
        try { return Promise.resolve(fn()); } catch (e) { return Promise.reject(e); }
    }

    function doDelete() {
        if (busy) return;

        /* Главный админ не удаляется: говорим об этом честно, но кнопку
           ни в коем случае не скрываем — она должна быть видна всегда. */
        if (isProtected()) {
            toast(t('settings.delete.mainAdmin',
                'Главный администратор не может удалить свой аккаунт.'), 'error');
            closeConfirm();
            return;
        }

        setBusy(true);

        var FB = window.AmanahFirebase;

        var defaultTask = withDefaultAuth(function () {
            var auth = window.firebase && window.firebase.auth ? window.firebase.auth() : null;
            var user = auth && auth.currentUser
                ? auth.currentUser
                : (typeof window.currentUser !== 'undefined' ? window.currentUser : null);
            var uid = user && user.uid;
            return wipeFirestore(uid).then(function () { return deleteUserOf(user); });
        }).catch(function (err) {
            if (err && err.code === 'auth/requires-recent-login') throw err;
            console.warn('[AMANAH] DEFAULT delete skipped:', err);
            return false;
        });

        var qaTask = (function () {
            try {
                var qa = FB && typeof FB.getAuth === 'function' ? FB.getAuth() : null;
                var qaUser = qa && qa.currentUser;
                /* Анонимный технический аккаунт Q&A не удаляем — он общий для гостя */
                if (!qaUser || qaUser.isAnonymous || !qaUser.email) return Promise.resolve(false);
                return deleteUserOf(qaUser);
            } catch (e) { return Promise.resolve(false); }
        })();

        Promise.all([defaultTask, qaTask]).then(function () {
            /* Отключаем RTDB-слушатели и локальные данные */
            try { if (FB && typeof FB.signOut === 'function') FB.signOut(); } catch (e) { /* ignore */ }
            try { window.localStorage.clear(); } catch (e) { /* ignore */ }
            try { window.sessionStorage.clear(); } catch (e) { /* ignore */ }

            toast(t('settings.delete.done', 'Аккаунт и данные удалены'), 'success');
            closeConfirm();
            setTimeout(function () {
                window.location.href = 'index.html?account=deleted';
            }, 1200);
        }).catch(function (err) {
            setBusy(false);
            closeConfirm();
            if (err && err.code === 'auth/requires-recent-login') {
                toast(t('settings.delete.relogin',
                    'Для удаления войдите в аккаунт заново и повторите — этого требует Firebase.'), 'error');
            } else {
                toast(t('settings.delete.error', 'Не удалось удалить аккаунт. Попробуйте ещё раз.'), 'error');
            }
        });
    }

    function bind() {
        var btn = $('delete-account-btn');
        if (btn) btn.addEventListener('click', openConfirm);

        var cancel = $('delete-cancel-btn');
        if (cancel) cancel.addEventListener('click', closeConfirm);

        var confirm = $('delete-confirm-btn');
        if (confirm) confirm.addEventListener('click', doDelete);

        var modal = $('delete-confirm-modal');
        if (modal) modal.addEventListener('click', function (e) {
            if (e.target === modal && !busy) closeConfirm();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !busy) closeConfirm();
        });

        ensureAlwaysVisible();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bind);
    } else {
        bind();
    }

    window.AmanahAccountDelete = { open: openConfirm, close: closeConfirm, run: doDelete };
})(window, document);
