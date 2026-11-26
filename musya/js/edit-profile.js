/* ============================================================
   AMANAH · страница редактирования профиля (edit-profile.html)
   Имя + Email в стиле приложения. Логику ВХОДА не меняем.
   Внизу страницы — «Выйти из аккаунта» (logout() из app.js) и
   «Удалить профиль» (модуль js/account-delete.js + окно подтверждения).
   смена почты использует уже существующий паттерн app.js
   (reauthenticateWithCredential → verifyBeforeUpdateEmail).
   При auth/requires-recent-login просим войти заново, не переписывая авторизацию.
   ============================================================ */
(function (window, document) {
    'use strict';

    function t(key, vars, fallback) {
        return (typeof window.T === 'function') ? window.T(key, vars, fallback)
            : (fallback != null ? fallback : key);
    }
    function $(id) { return document.getElementById(id); }
    function toast(msg, kind) {
        if (typeof window.showToast === 'function') window.showToast(msg, kind || 'success');
        else window.alert(msg);
    }

    function currentUserData() {
        var u = null;
        try {
            if (window.firebase && window.firebase.auth) {
                u = window.firebase.auth().currentUser;
            }
        } catch (e) { /* SDK ещё грузится */ }
        if (!u && typeof window.currentUser !== 'undefined') u = window.currentUser;
        if (!u && typeof currentUser !== 'undefined') u = currentUser;
        return u || null;
    }

    function render() {
        var u = currentUserData();
        var form = $('edit-profile-form');
        var guest = $('edit-guest');

        if (u) {
            if (form) form.hidden = false;
            if (guest) guest.hidden = true;
            var name = $('edit-name');
            var email = $('edit-email');
            if (name) name.value = u.displayName || '';
            if (email) email.value = u.email || '';
            var hint = $('edit-email-hint');
            if (hint) hint.textContent = t('editProfile.emailHint', null,
                'Для смены почты укажите текущий пароль — это требует Firebase.');
        } else {
            if (form) form.hidden = true;
            if (guest) guest.hidden = false;
        }
    }

    function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

    function withFirebase(fn) {
        if (typeof window.withFirebase === 'function') {
            return new Promise(function (resolve, reject) {
                window.withFirebase(function () {
                    try { resolve(fn()); } catch (e) { reject(e); }
                });
            });
        }
        try { return Promise.resolve(fn()); } catch (e) { return Promise.reject(e); }
    }

    function save() {
        var u = currentUserData();
        if (!u) { window.location.href = 'profile.html?auth=1'; return; }

        var nameEl = $('edit-name');
        var emailEl = $('edit-email');
        var passEl = $('edit-current-pass');
        var btn = $('edit-save-btn');
        var newName = (nameEl && nameEl.value || '').trim();
        var newEmail = (emailEl && emailEl.value || '').trim();
        var pass = (passEl && passEl.value || '').trim();

        if (!validEmail(newEmail)) {
            toast(t('editProfile.badEmail', null, 'Проверьте адрес электронной почты'), 'error');
            if (emailEl) emailEl.focus();
            return;
        }

        var emailChanged = newEmail.toLowerCase() !== String(u.email || '').toLowerCase();
        if (emailChanged && !pass) {
            toast(t('editProfile.needPass', null, 'Для смены почты введите текущий пароль'), 'error');
            if (passEl) passEl.focus();
            return;
        }

        if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }

        var nameTask = (newName && newName !== (u.displayName || ''))
            ? withFirebase(function () { return u.updateProfile({ displayName: newName }); })
                .catch(function (e) { throw e; })
            : Promise.resolve();

        var emailTask = emailChanged
            ? withFirebase(function () {
                var credential = window.firebase.auth.EmailAuthProvider.credential(u.email, pass);
                return u.reauthenticateWithCredential(credential)
                    .then(function () { return u.verifyBeforeUpdateEmail(newEmail); });
            })
            : Promise.resolve();

        Promise.all([nameTask, emailTask]).then(function () {
            toast(emailChanged
                ? t('editProfile.savedEmail', null, 'Имя сохранено. Подтвердите новую почту по ссылке из письма.')
                : t('editProfile.saved', null, 'Профиль сохранён'), 'success');
            if (passEl) passEl.value = '';
            /* app.js сам обновит заголовок профиля по amanah:authchange */
            document.dispatchEvent(new CustomEvent('amanah:authchange'));
            setTimeout(render, 400);
        }).catch(function (err) {
            var code = err && err.code;
            if (code === 'auth/wrong-password') {
                toast(t('editProfile.wrongPass', null, 'Неверный текущий пароль'), 'error');
            } else if (code === 'auth/requires-recent-login') {
                toast(t('editProfile.relogin', null,
                    'Войдите в аккаунт заново и повторите — этого требует Firebase.'), 'error');
            } else {
                toast(t('editProfile.error', null, 'Не удалось сохранить. Попробуйте ещё раз.'), 'error');
            }
        }).then(function () {
            if (btn) { btn.disabled = false; btn.classList.remove('is-busy'); }
        });
    }

    function bind() {
        var btn = $('edit-save-btn');
        if (btn) btn.addEventListener('click', save);

        var form = $('edit-profile-form');
        if (form) form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

        var guestBtn = $('edit-guest-login');
        if (guestBtn) guestBtn.addEventListener('click', function () {
            window.location.href = 'profile.html?auth=1';
        });

        var logoutBtn = $('logout-card-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', function () {
            /* Проверенная логика выхода из js/app.js (синхронизация + оба Auth).
               Авторизацию не переписываем. */
            if (typeof window.logout === 'function') window.logout();
            else window.location.href = 'profile.html';
        });

        document.addEventListener('amanah:authchange', render);
        document.addEventListener('amanah:languagechange', render);
        [300, 1400, 3200].forEach(function (ms) { setTimeout(render, ms); });
        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bind);
    } else {
        bind();
    }
})(window, document);
