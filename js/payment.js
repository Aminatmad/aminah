/* ============================================================
   AMANAH · создание платежа ЮKassa
   ------------------------------------------------------------
   Схема: выбор тарифа → «Оплатить» → POST /v3/payments →
          confirmation.confirmation_url → редирект на оплату (СБП/карта).

   ⚠ ТЕСТОВЫЙ ВАРИАНТ (напрямую из браузера), как просили в ТЗ.
   Для реального запуска ключи и сам POST нужно перенести на СЕРВЕР:
   см. подробный комментарий в js/payment-config.js. Без сервера
   браузер упрётся в CORS, а секретный ключ будет виден всем.
   ============================================================ */
(function (window, document) {
    'use strict';

    function t(key, vars, fallback) {
        return (typeof window.T === 'function') ? window.T(key, vars, fallback)
            : (fallback != null ? fallback : key);
    }

    function cfg() { return window.YooKassaConfig || null; }

    function uuid() {
        try {
            if (window.crypto && typeof window.crypto.randomUUID === 'function') {
                return window.crypto.randomUUID();
            }
        } catch (e) { /* старый браузер */ }
        return 'amanah-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }

    function returnUrl() {
        var c = cfg();
        var path = (c && c.RETURN_PATH) || '/settings.html?payment=success';
        try { return new URL(path, window.location.origin).href; }
        catch (e) { return window.location.origin + path; }
    }

    function basicAuth(c) {
        var raw = c.shopId() + ':' + c.secretKey();
        try { return window.btoa(unescape(encodeURIComponent(raw))); }
        catch (e) { return window.btoa(raw); }
    }

    /* ---------- Непосредственно запрос в API ЮKassa (POST) ---------- */
    function postToYooKassa(c, payload) {
        return window.fetch(c.API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Idempotence-Key': uuid(),
                'Authorization': 'Basic ' + basicAuth(c)
            },
            body: JSON.stringify(payload)
        }).then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
                if (!res.ok) {
                    var msg = (data && data.description) || ('HTTP ' + res.status);
                    var err = new Error(msg);
                    err.code = (data && data.code) || 'yookassa/http';
                    throw err;
                }
                return data;
            });
        });
    }

    /* ---------- Публичная функция создания платежа ---------- */
    function createPayment(planKey) {
        var c = cfg();
        if (!c) return Promise.reject(new Error('payment-config.js не загружен'));

        var plan = c.PLANS[planKey === 'month' ? 'month' : 'year'];
        var payload = {
            amount: { value: plan.value, currency: c.CURRENCY },
            confirmation: { type: 'redirect', return_url: returnUrl() },
            capture: true,
            description: plan.title,
            metadata: { plan: planKey, app: 'amanah-pwa' }
        };

        /* ТЕСТ: ключи ещё не вставлены / сервера нет — отдаём мок,
           чтобы кнопка работала и интерфейс не ломался. */
        if (c.DEMO_MODE || !c.hasRealKeys()) {
            return Promise.resolve({
                id: 'demo-' + Date.now(),
                status: 'pending',
                demo: true,
                confirmation: {
                    type: 'redirect',
                    confirmation_url: returnUrl() + '&demo=1'
                },
                amount: payload.amount
            });
        }

        /* Реальный POST. В проде этот участок должен жить на сервере:
           браузер → /api/create-payment → api.yookassa.ru (Basic + ключ). */
        return postToYooKassa(c, payload);
    }

    /* ---------- Сообщение после возврата с оплаты ---------- */
    function handleReturn() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('payment') !== 'success') return;
        var demo = params.get('demo') === '1';
        var msg = demo
            ? t('payment.demoDone', null, 'Тестовый режим: платёж создан без списания. Вставьте ключи и перенесите их на сервер для реальной оплаты.')
            : t('payment.returned', null, 'Платёж отправлен. Статус подтвердит сервер после вебхука ЮKassa.');
        setTimeout(function () {
            if (typeof window.showToast === 'function') window.showToast(msg, 'success');
            else window.alert(msg);
        }, 700);
    }

    window.AmanahPayment = {
        createPayment: createPayment,
        returnUrl: returnUrl,
        isDemo: function () { var c = cfg(); return !c || c.DEMO_MODE || !c.hasRealKeys(); }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handleReturn);
    } else {
        handleReturn();
    }
})(window, document);
