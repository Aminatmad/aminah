/* ============================================================
   AMANAH · создание платежа (два режима, без секретов в браузере)

   РЕЖИМ 1 «ссылки»: кнопка просто открывает готовую ссылку на оплату,
     созданную в личном кабинете ЮKassa. Ни ключей, ни сервера.
   РЕЖИМ 2 «сервер» (не обязательный): POST на Cloudflare Worker
     или любой другой сервер, который вызывает ЮKassa со своими ключами.

   В обоих случаях premium.js получает confirmation_url и делает
   window.location.assign() — редирект на страницу оплаты.
   ============================================================ */
(function (window, document) {
    'use strict';

    function t(key, vars, fallback) {
        return (typeof window.T === 'function') ? window.T(key, vars, fallback)
            : (fallback != null ? fallback : key);
    }

    function cfg() { return window.YooKassaConfig || null; }

    function returnUrl() {
        var c = cfg();
        var path = (c && c.RETURN_PATH) || '/aminah/settings.html?payment=success';
        try { return new URL(path, window.location.origin).href; }
        catch (e) { return window.location.origin + path; }
    }

    function notConfigured() {
        var e = new Error(t('payment.notConfigured', null,
            'Оплата пока не подключена: вставьте ссылки на оплату или адрес Worker в js/payment-config.js'));
        e.code = 'payment/not-configured';
        return e;
    }

    /* ---------- РЕЖИМ 1: готовая ссылка из личного кабинета ---------- */
    function linkPayment(c, plan) {
        var url = String((c.LINKS && c.LINKS[plan]) || '').trim();
        if (!c.isLink(url)) {
            var e = new Error(t('payment.linkMissing', null,
                'Для этого тарифа ещё не вставлена ссылка на оплату из личного кабинета ЮKassa'));
            e.code = 'payment/link-missing';
            return Promise.reject(e);
        }
        return Promise.resolve({
            id: null,
            status: null,
            confirmation: { type: 'redirect', confirmation_url: url }
        });
    }

    /* ---------- РЕЖИМ 2: Cloudflare Worker ---------- */
    function workerPayment(c, plan) {
        return window.fetch(String(c.WORKER_URL).trim(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ plan: plan })
        }).then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
                if (!res.ok) {
                    var e = new Error(data.message || ('HTTP ' + res.status));
                    e.code = data.error || 'worker/http';
                    throw e;
                }
                var url = data && data.confirmation_url;
                if (!url) {
                    var e2 = new Error(t('payment.noUrl', null, 'Сервер не вернул ссылку на оплату'));
                    e2.code = 'payment/no-url';
                    throw e2;
                }
                return {
                    id: data.id || null,
                    status: data.status || null,
                    confirmation: { type: 'redirect', confirmation_url: url }
                };
            });
        });
    }

    /* ---------- Публичная функция ---------- */
    function createPayment(planKey) {
        var c = cfg();
        if (!c) return Promise.reject(notConfigured());
        var plan = planKey === 'month' ? 'month' : 'year';
        var mode = typeof c.mode === 'function' ? c.mode() : 'none';

        if (mode === 'links') return linkPayment(c, plan);
        if (mode === 'worker') return workerPayment(c, plan);
        return Promise.reject(notConfigured());
    }

    /* ---------- Сообщение после возврата с оплаты ---------- */
    function handleReturn() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('payment') !== 'success') return;
        var msg = t('payment.returned', null,
            'Платёж отправлен. Статус подтвердит сервер после вебхука ЮKassa.');
        setTimeout(function () {
            if (typeof window.showToast === 'function') window.showToast(msg, 'success');
            else window.alert(msg);
        }, 700);
    }

    window.AmanahPayment = {
        createPayment: createPayment,
        returnUrl: returnUrl,
        isDemo: function () {
            var c = cfg();
            return !c || typeof c.mode !== 'function' || c.mode() === 'none';
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handleReturn);
    } else {
        handleReturn();
    }
})(window, document);
