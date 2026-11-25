/* ============================================================
   AMANAH · Firebase (проект amanah-a7c74)
   Realtime Database (questions/, admins/) + Authentication.

   ГАРАНТИЯ ДЛЯ СТРОГИХ ПРАВИЛ (".read": "auth != null", ".write": ...):
   ready() сначала обеспечивает АВТОРИЗОВАННУЮ сессию в Auth ЭТОГО ЖЕ
   проекта (именованное приложение 'amanahQA'), и только после этого
   разрешает подключать слушатели RTDB и писать данные. База и Auth
   созданы от одного app, поэтому RTDB SDK автоматически прикладывает
   токен currentUser к каждому запросу.

   Сессия берётся в таком порядке:
     1) сохранённый вход Email/Password (onAuthStateChanged);
     2) signInAnonymously() — тихий вход для гостей, если провайдер включён;
     3) если оба недоступны — токена нет: слушатели НЕ подключаются,
        записи отклоняются с понятной ошибкой, а не с глухим PERMISSION_DENIED.

   ВАЖНО: js/app.js работает с ДРУГИМ проектом (amanah-f1d36, [DEFAULT]).
   Его пользователь НЕ имеет токена для amanah-a7c74, поэтому для записи
   вопросов используется исключительно getAuth().currentUser.

   SDK: firebase compat v8.10.1. Аналог модульного getAuth(app) из v9 —
   firebase.auth(app), он и используется внутри getAuth() ниже.
   ============================================================ */
(function (window, document) {
    'use strict';

    var QA_CONFIG = {
        apiKey: "AIzaSyDjmofDNqALiTfy2Pv91oSJEQ4V4g4wUvA",
        authDomain: "amanah-a7c74.firebaseapp.com",
        databaseURL: "https://amanah-a7c74-default-rtdb.firebaseio.com",
        projectId: "amanah-a7c74",
        storageBucket: "amanah-a7c74.firebasestorage.app",
        messagingSenderId: "667525672817",
        appId: "1:667525672817:web:af59e6afa46519e678d0d0"
    };

    var SDK_VERSION = '8.10.1';
    var SDK_BASE = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/';
    var APP_NAME = 'amanahQA';

    var STATUS_PENDING = 'В обработке';
    var STATUS_ANSWERED = 'Отвечено';
    var MAIN_ADMIN = 'ziyojon06@gmail.com';

    var database = null;
    var qaAuth = null;          // getAuth() -> firebase.auth(app)
    var loading = null;
    var authEnsured = false;
    var appInitialized = false; // защита от гонки с первым onAuthStateChanged(null)

    /* Кэш и подписки admins/ */
    var adminsCache = [];
    var adminSubs = [];
    var adminsReady = false;
    var adminsListenerOn = false;

    /* Подписки questions/ (один общий слушатель на всех потребителей) */
    var questionSubs = [];
    var questionsListenerOn = false;
    var questionsLoaded = false;
    var lastQuestions = [];
    var questionsRef = null;
    var questionsHandler = null;
    var adminsRef = null;
    var adminsHandler = null;

    var loggedOnce = {};        // защита от спама в консоли

    /* ---------- Утилиты ---------- */
    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src;
            s.async = true;
            s.onload = function () { resolve(); };
            s.onerror = function () { reject(new Error('Не удалось загрузить ' + src)); };
            document.head.appendChild(s);
        });
    }

    function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

    function norm(email) { return String(email == null ? '' : email).trim().toLowerCase(); }

    function lang() {
        return (window.I18N && typeof window.I18N.getLang === 'function')
            ? window.I18N.getLang() : 'ru';
    }

    function guestName() {
        var l = lang();
        return l === 'ar' ? 'ضيف' : (l === 'en' ? 'Guest' : 'Гость');
    }

    function emit(name, detail) {
        try { document.dispatchEvent(new CustomEvent(name, { detail: detail || null })); }
        catch (e) { /* старые браузеры */ }
    }

    /* app.js проверяет «!firebase.apps.length» перед созданием [DEFAULT].
       Гарантируем [DEFAULT] с конфигурацией СТАРОГО проекта. */
    function ensureDefaultApp(fb) {
        try {
            var hasDefault = (fb.apps || []).some(function (a) { return a.name === '[DEFAULT]'; });
            if (hasDefault) return;
            var legacy = null;
            try {
                /* firebaseConfig — глобальная привязка из js/app.js */
                if (typeof firebaseConfig !== 'undefined' && firebaseConfig) legacy = firebaseConfig;
            } catch (e) { /* app.js не подключён */ }
            if (legacy) fb.initializeApp(legacy);
        } catch (e) { /* ignore */ }
    }

    /* ---------- Диагностика ошибок авторизации ---------- */
    function isPermissionError(err) {
        if (!err) return false;
        var code = String(err.code || '');
        var msg = String(err.message || '');
        return code === 'PERMISSION_DENIED' || code === 'permission_denied' ||
            msg.indexOf('PERMISSION_DENIED') >= 0 || msg.indexOf('permission_denied') >= 0;
    }

    /* Требование 2: понятное сообщение в консоли при PERMISSION_DENIED */
    function handlePermissionError(context, err) {
        if (!isPermissionError(err)) return false;
        var key = 'denied:' + context;
        if (!loggedOnce[key]) {
            loggedOnce[key] = true;
            console.error(
                '[AMANAH Firebase] Нет токена авторизации (PERMISSION_DENIED) при обращении к ' + context + '. ' +
                'Auth проекта amanah-a7c74 не авторизован: войдите по Email/Password или включите ' +
                'провайдер Anonymous в Firebase Authentication, затем проверьте правила Realtime Database ' +
                '(".read"/".write": "auth != null").', err
            );
        }
        emit('amanah:qapermission', { context: context, error: err });
        return true;
    }

    function logNoToken(context) {
        var key = 'notoken:' + context;
        if (loggedOnce[key]) return;
        loggedOnce[key] = true;
        console.warn(
            '[AMANAH Firebase] Нет токена авторизации: пользователь не авторизован в Firebase Auth (' +
            context + '). Чтение/запись RTDB пропущены до входа. Включите Anonymous или войдите по Email/Password.'
        );
    }

    /* ---------- Состояние Auth ---------- */
    function getAuth() { return qaAuth; }

    function isAuthorized() { return !!(qaAuth && qaAuth.currentUser); }

    /* "Реальный" аккаунт (не анонимный) — для заглушки «войдите в профиль».
       Легаси-сессия старого проекта учитывается только при наличии токена
       в Auth этого проекта: иначе форму показывать нельзя (запись не пройдёт). */
    function isRealAccount() {
        var u = qaAuth && qaAuth.currentUser;
        if (u && !u.isAnonymous && u.email) return true;
        if (!u) return false;
        try {
            if (typeof currentUser !== 'undefined' && currentUser && currentUser.email) return true;
        } catch (e) { /* привязка ещё не инициализирована */ }
        return false;
    }

    /* Для UI (email-admins, имена): предпочитаем реальный вход, затем
       легаси-пользователя app.js, и лишь в конце — анонимного. */
    function getCurrentUser() {
        var u = qaAuth && qaAuth.currentUser;
        if (u && !u.isAnonymous) return u;
        try {
            if (typeof currentUser !== 'undefined' && currentUser && currentUser.email) return currentUser;
        } catch (e) { /* ignore */ }
        return u || null;
    }

    /* Диагностика для админ-панели: видно, передан ли токен */
    function authState() {
        var a = getAuth();
        var u = a && a.currentUser;
        var provider = null;
        if (u && u.providerData && u.providerData.length) provider = u.providerData[0].providerId;
        else if (u && u.isAnonymous) provider = 'anonymous';
        return {
            authenticated: !!u,
            anonymous: !!(u && u.isAnonymous),
            uid: u ? String(u.uid) : null,
            email: u && u.email ? String(u.email) : null,
            provider: provider
        };
    }

    /* Требование 1: авторизация ДО любых обращений к RTDB.
       1) ждём восстановления сохранённой сессии Email/Password;
       2) иначе signInAnonymously() (тихо, без пароля);
       3) иначе честно сообщаем, что токена нет. */
    function ensureAuthSession() {
        if (authEnsured) return Promise.resolve(qaAuth && qaAuth.currentUser);
        if (!qaAuth) return Promise.resolve(null);

        return new Promise(function (resolve) {
            var settled = false;
            var unsub = null;
            var timer = null;

            function finish(user) {
                if (settled) return;
                settled = true;
                if (timer) clearTimeout(timer);
                try { if (unsub) unsub(); } catch (e) { /* ignore */ }
                resolve(user || null);
            }

            if (qaAuth.currentUser) { finish(qaAuth.currentUser); return; }

            timer = setTimeout(function () { finish(null); }, 1500);
            try {
                unsub = qaAuth.onAuthStateChanged(function (user) { finish(user || null); });
            } catch (e) { finish(null); }
        }).then(function (user) {
            if (user) { authEnsured = true; return user; }
            /* Гонка: пока ждали, сессия могла восстановиться */
            if (qaAuth.currentUser) { authEnsured = true; return qaAuth.currentUser; }
            if (!qaAuth || typeof qaAuth.signInAnonymously !== 'function') {
                logNoToken('Firebase Auth');
                authEnsured = true;
                return null;
            }
            /* Пробуем анонимный вход на КАЖДОЙ загрузке страницы: провайдер
               могли включить после прошлого визита, поэтому никакого
               «залипающего» флага в localStorage/sessionStorage. */
            return qaAuth.signInAnonymously()
                .then(function (cred) {
                    authEnsured = true;
                    return cred && cred.user ? cred.user : null;
                })
                .catch(function (err) {
                    authEnsured = true;
                    var key = 'anonymous-failed';
                    if (!loggedOnce[key]) {
                        loggedOnce[key] = true;
                        console.warn(
                            '[AMANAH Firebase] Не удалось получить токен авторизации: signInAnonymously ' +
                            'отклонён (' + (err && err.code ? err.code : 'unknown') + '); связанный с этим ' +
                            'HTTP 400 в консоли ожидаем и безопасен. Провайдер Anonymous нужно включить ' +
                            'ИМЕННО в проекте amanah-a7c74 (там же, где Realtime Database): Firebase Console → ' +
                            'Authentication → Sign-in method → Anonymous. Токен проекта amanah-f1d36 для этой ' +
                            'базы не подходит. Альтернатива — один раз войти в профиль по Email/Password: ' +
                            'linkAuth() авторизует в amanah-a7c74. До входа чтение/запись RTDB при правилах ' +
                            '"auth != null" недоступны.'
                        );
                    }
                    return null;
                });
        });
    }

    function detachRtdbListeners() {
        try { if (questionsRef && questionsHandler) questionsRef.off('value', questionsHandler); }
        catch (e) { /* ignore */ }
        try { if (adminsRef && adminsHandler) adminsRef.off('value', adminsHandler); }
        catch (e) { /* ignore */ }
        questionsRef = null; questionsHandler = null;
        adminsRef = null; adminsHandler = null;
        questionsListenerOn = false;
        adminsListenerOn = false;
        questionsLoaded = false;
        lastQuestions = [];
    }

    /* ---------- Инициализация: Database + Auth ---------- */
    function ready() {
        if (database && qaAuth && authEnsured) return Promise.resolve(database);
        if (loading) return loading;

        loading = (async function () {
            try {
                if (typeof window.ensureFirebase === 'function') await window.ensureFirebase();
            } catch (e) { /* офлайн — работаем без старого проекта */ }

            if (typeof window.firebase === 'undefined' || !window.firebase.initializeApp) {
                await loadScript(SDK_BASE + 'firebase-app.js');
            }
            var fb = window.firebase;
            if (!fb || !fb.initializeApp) throw new Error('Firebase SDK не загружен');

            ensureDefaultApp(fb);

            if (typeof fb.database !== 'function') await loadScript(SDK_BASE + 'firebase-database.js');
            if (typeof fb.auth !== 'function') await loadScript(SDK_BASE + 'firebase-auth.js');

            var app;
            try { app = fb.app(APP_NAME); }
            catch (e) { app = fb.initializeApp(QA_CONFIG, APP_NAME); }

            database = (typeof fb.database === 'function') ? fb.database(app) : app.database();
            qaAuth = (typeof fb.auth === 'function') ? fb.auth(app) : null;

            /* Один постоянный слушатель состояния входа: как только токен
               появляется (Email/Password или Anonymous) — подключаем RTDB. */
            if (qaAuth && typeof qaAuth.onAuthStateChanged === 'function') {
                qaAuth.onAuthStateChanged(function (user) {
                    emit('amanah:qaauthchange', { user: user || null, state: authState() });
                    /* Первый вызов при старте принадлежит ensureAuthSession() —
                       не запускаем второй анонимный вход параллельно с ready(). */
                    if (!appInitialized) return;
                    if (!user) {
                        /* Токен пропал (выход) — снимаем слушатели, иначе
                           при строгих правилах получим PERMISSION_DENIED,
                           и заново получаем анонимный токен. */
                        detachRtdbListeners();
                        authEnsured = false;
                        ensureAuthSession().then(function () {
                            if (database) { attachAdminsListener(); attachQuestionsListener(); }
                        }).catch(function () { /* ignore */ });
                        return;
                    }
                    if (database) {
                        attachAdminsListener();
                        attachQuestionsListener();
                    }
                });
            }

            /* >>> АВТОРИЗАЦИЯ ДО ЛЮБОГО ЧТЕНИЯ/ЗАПИСИ <<< */
            await ensureAuthSession();
            appInitialized = true;

            attachAdminsListener();
            attachQuestionsListener();
            return database;
        })().catch(function (err) {
            loading = null;
            throw err;
        });

        return loading;
    }

    function db() { return database; }

    function onAuth(cb) {
        return ready().then(function () {
            if (!qaAuth || typeof qaAuth.onAuthStateChanged !== 'function') {
                cb(getCurrentUser());
                return function () {};
            }
            return qaAuth.onAuthStateChanged(function () { cb(getCurrentUser()); });
        }).catch(function () {
            cb(getCurrentUser());
            return function () {};
        });
    }

    /* Связка логина профиля с Firebase Auth этого проекта. */
    function linkAuth(email, pass, isRegister) {
        var e = String(email || '').trim();
        var p = String(pass || '');
        if (!e || !p) return Promise.resolve(null);

        return ready().then(function () {
            if (!qaAuth) return null;
            if (isRegister) {
                return qaAuth.createUserWithEmailAndPassword(e, p)
                    .then(function (cred) { return cred.user; })
                    .catch(function (err) {
                        if (err && err.code === 'auth/email-already-in-use') {
                            return qaAuth.signInWithEmailAndPassword(e, p).then(function (c) { return c.user; });
                        }
                        throw err;
                    });
            }
            return qaAuth.signInWithEmailAndPassword(e, p)
                .then(function (cred) { return cred.user; })
                .catch(function (err) {
                    var code = err && err.code;
                    if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' ||
                        code === 'auth/wrong-password') {
                        return qaAuth.createUserWithEmailAndPassword(e, p)
                            .then(function (cred) { return cred.user; });
                    }
                    throw err;
                });
        }).then(function (user) {
            return user;
        }).catch(function (err) {
            console.warn('[AMANAH Firebase] Не удалось связать аккаунт с Auth:', err && err.code);
            return null;
        });
    }

    function signOut() {
        return ready().then(function () {
            if (qaAuth && typeof qaAuth.signOut === 'function') return qaAuth.signOut();
        }).catch(function () { /* ignore */ });
    }

    /* ---------- Идентификация: uid для фильтрации вопросов ---------- */
    function rememberId(uid) {
        var arr = [];
        try { arr = JSON.parse(lsGet('amanah_qa_ids') || '[]'); } catch (e) { arr = []; }
        if (!Array.isArray(arr)) arr = [];
        var s = String(uid);
        if (arr.indexOf(s) < 0) {
            arr.push(s);
            lsSet('amanah_qa_ids', JSON.stringify(arr.slice(-16)));
        }
        return arr.map(String);
    }

    function identity() {
        var uid = null, name = '', email = '';
        var u = getCurrentUser();
        if (u) {
            if (u.uid) uid = String(u.uid);
            name = u.displayName || u.email || '';
            email = u.email || '';
        }
        try {
            if (typeof window.getActiveUid === 'function') {
                var legacyUid = window.getActiveUid();
                if (legacyUid) rememberId(legacyUid);
            }
        } catch (e) { /* ignore */ }
        if (!uid) {
            try { if (typeof window.getActiveUid === 'function') uid = window.getActiveUid(); }
            catch (e) { /* ignore */ }
        }
        if (!uid) uid = lsGet('amanah_qa_uid');
        if (!uid) {
            uid = 'guest-' + Math.random().toString(36).slice(2, 10);
            lsSet('amanah_qa_uid', uid);
        }
        uid = String(uid);
        if (!name) name = lsGet('amanah_qa_name') || guestName();
        rememberId(uid);
        return { uid: uid, name: name, email: email };
    }

    function myIds() {
        var ids = [];
        try { ids = rememberId(identity().uid); } catch (e) { ids = []; }
        if (qaAuth && qaAuth.currentUser && qaAuth.currentUser.uid) {
            var auid = String(qaAuth.currentUser.uid);
            if (ids.indexOf(auid) < 0) ids.push(auid);
        }
        try {
            if (typeof window.getActiveUid === 'function') {
                var luid = window.getActiveUid();
                if (luid && ids.indexOf(String(luid)) < 0) ids.push(String(luid));
            }
        } catch (e) { /* ignore */ }
        var guest = lsGet('amanah_qa_uid');
        if (guest && ids.indexOf(String(guest)) < 0) ids.push(String(guest));
        return ids.map(String);
    }

    /* ---------- admins/ (слушатель только после авторизации) ---------- */
    function attachAdminsListener() {
        if (adminsListenerOn || !database || !adminSubs.length) return;
        if (!isAuthorized()) { logNoToken('admins/'); return; }
        adminsListenerOn = true;
        try {
            adminsRef = database.ref('admins');
            adminsHandler = adminsRef.on('value', function (snapshot) {
                var arr = [];
                snapshot.forEach(function (child) {
                    var v = child.val();
                    if (!v || !v.email) return;
                    arr.push({
                        key: child.key,
                        email: norm(v.email),
                        addedAt: v.addedAt || 0,
                        addedBy: v.addedBy || ''
                    });
                });
                adminsCache = arr;
                adminsReady = true;
                var copy = adminList();
                adminSubs.forEach(function (cb) { try { cb(copy); } catch (e) {} });
                emit('amanah:adminschange', { admins: copy });
            }, function (err) { handlePermissionError('admins/', err); });
        } catch (e) { /* ignore */ }
    }

    function isMainAdmin(email) { return norm(email) === MAIN_ADMIN; }

    function isAdmin(email) {
        var e = norm(email);
        if (!e) return false;
        if (e === MAIN_ADMIN) return true;
        return adminsCache.some(function (a) { return a.email === e; });
    }

    function adminList() {
        var list = [{ key: '', email: MAIN_ADMIN, main: true, addedAt: 0 }];
        adminsCache.forEach(function (a) {
            if (a.email === MAIN_ADMIN) return;
            list.push({ key: a.key, email: a.email, main: false, addedAt: a.addedAt });
        });
        return list;
    }

    function watchAdmins(cb) {
        adminSubs.push(cb);
        if (adminsReady) cb(adminList());
        ready().then(attachAdminsListener).catch(function () {});
        return function () {
            var i = adminSubs.indexOf(cb);
            if (i >= 0) adminSubs.splice(i, 1);
        };
    }

    function validEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm(email));
    }

    function addAdmin(email) {
        var e = norm(email);
        if (!validEmail(e)) {
            var err = new Error('INVALID_EMAIL'); err.code = 'qa/invalid-email';
            return Promise.reject(err);
        }
        if (isAdmin(e)) {
            var err2 = new Error('DUPLICATE'); err2.code = 'qa/duplicate-admin';
            return Promise.reject(err2);
        }
        return ready().then(function () {
            if (!isAuthorized()) {
                logNoToken('admins/');
                var e3 = new Error('Нет токена авторизации'); e3.code = 'NO_AUTH_TOKEN';
                throw e3;
            }
            var u = getCurrentUser();
            return database.ref('admins').push({
                email: e,
                addedAt: Date.now(),
                addedBy: u && u.email ? norm(u.email) : ''
            });
        }).catch(function (err) {
            handlePermissionError('admins/', err);
            throw err;
        });
    }

    function removeAdmin(key, email) {
        if (isMainAdmin(email) || !key) {
            var err = new Error('MAIN_ADMIN'); err.code = 'qa/main-admin';
            return Promise.reject(err);
        }
        return ready().then(function () {
            if (!isAuthorized()) {
                var e = new Error('Нет токена авторизации'); e.code = 'NO_AUTH_TOKEN';
                throw e;
            }
            return database.ref('admins/' + key).remove();
        }).catch(function (err) {
            handlePermissionError('admins/' + key, err);
            throw err;
        });
    }

    /* ---------- questions/ (один слушатель, только после авторизации) ---------- */
    function attachQuestionsListener() {
        if (questionsListenerOn || !database || !questionSubs.length) return;
        if (!isAuthorized()) { logNoToken('questions/'); return; }
        questionsListenerOn = true;
        try {
            questionsRef = database.ref('questions');
            questionsHandler = questionsRef.on('value', function (snapshot) {
                var list = [];
                snapshot.forEach(function (child) {
                    var value = child.val();
                    if (!value || typeof value !== 'object') return;
                    value.key = child.key;
                    list.push(value);
                });
                lastQuestions = list;
                questionsLoaded = true;
                var copy = list.slice();
                questionSubs.forEach(function (s) {
                    try { s.onData(copy); } catch (e) { console.warn('Q&A onData:', e); }
                });
            }, function (err) {
                handlePermissionError('questions/', err);
                questionSubs.forEach(function (s) {
                    if (s.onError) { try { s.onError(err); } catch (e) {} }
                });
            });
        } catch (e) { /* ignore */ }
    }

    function watchQuestions(onData, onError) {
        var sub = { onData: onData, onError: onError };
        questionSubs.push(sub);
        return ready().then(function () {
            attachQuestionsListener();
            if (questionsLoaded && questionsListenerOn) {
                try { onData(lastQuestions.slice()); } catch (e) {}
            } else if (!isAuthorized() && onError) {
                try { onError({ code: 'NO_AUTH_TOKEN' }); } catch (e) {}
            }
            return function () {
                var i = questionSubs.indexOf(sub);
                if (i >= 0) questionSubs.splice(i, 1);
            };
        });
    }

    /* Требование 3: userId строго из auth.currentUser.uid */
    function submitQuestion(text, meta) {
        return ready().then(function (databaseRef) {
            var auth = getAuth();
            var user = auth && auth.currentUser;
            if (!user) {
                logNoToken('questions/');
                var err = new Error('Нет токена авторизации Firebase Auth');
                err.code = 'NO_AUTH_TOKEN';
                throw err;
            }
            var email = norm(user.email || '');
            var payload = {
                text: String(text),
                userName: (meta && meta.userName) || user.displayName || user.email || '',
                email: email,
                userEmail: email,                       // совместимость со старыми карточками
                userId: String(user.uid),               // <<< auth.currentUser.uid
                userIsAnonymous: !!user.isAnonymous,
                lang: lang(),
                createdAt: Date.now(),
                status: STATUS_PENDING,
                answer: '',
                answeredAt: null
            };
            var ref = databaseRef.ref('questions').push();
            return ref.set(payload).then(function () {
                return { key: ref.key, data: payload };
            });
        }).catch(function (err) {
            handlePermissionError('questions/', err);
            throw err;
        });
    }

    function answerQuestion(key, text) {
        return ready().then(function (databaseRef) {
            if (!isAuthorized()) {
                var e = new Error('Нет токена авторизации'); e.code = 'NO_AUTH_TOKEN';
                throw e;
            }
            return databaseRef.ref('questions/' + key).update({
                answer: String(text),
                status: STATUS_ANSWERED,
                answeredAt: Date.now()
            });
        }).catch(function (err) {
            handlePermissionError('questions/' + key, err);
            throw err;
        });
    }

    /* ---------- Экспорт ---------- */
    window.AmanahFirebase = {
        config: QA_CONFIG,
        ready: ready,
        db: db,
        getAuth: getAuth,
        authState: authState,
        isAuthorized: isAuthorized,
        isRealAccount: isRealAccount,
        currentUser: getCurrentUser,
        onAuth: onAuth,
        ensureAuthSession: ensureAuthSession,
        linkAuth: linkAuth,
        signOut: signOut,
        identity: identity,
        myIds: myIds,
        MAIN_ADMIN: MAIN_ADMIN,
        isMainAdmin: isMainAdmin,
        isAdmin: isAdmin,
        adminList: adminList,
        watchAdmins: watchAdmins,
        addAdmin: addAdmin,
        removeAdmin: removeAdmin,
        validEmail: validEmail,
        submitQuestion: submitQuestion,
        watchQuestions: watchQuestions,
        answerQuestion: answerQuestion,
        STATUS_PENDING: STATUS_PENDING,
        STATUS_ANSWERED: STATUS_ANSWERED
    };
})(window, document);
