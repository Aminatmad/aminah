/* ============================================================
   AMANAH · настройки оплаты (БЕЗ секретов в браузере!)
   ------------------------------------------------------------
   Ключей ЮKassa здесь НЕТ и быть не должно: всё, что лежит на
   GitHub Pages, видно любому посетителю в DevTools.

   Поддерживается ДВА режима — заполните ЛЮБОЙ ОДИН:

   РЕЖИМ 1 (самый простой, рекомендую): готовые ссылки на оплату
     Создайте их в личном кабинете ЮKassa -> «Выставление счетов»
     (раздел «Приём платежей без сайта»). Две ссылки: 199 и 1490 ₽.
     Ни кода, ни ключей, ни сервера — не нужно вообще.

   РЕЖИМ 2 (не обязательный): Cloudflare Worker или любой другой сервер
     Впишите адрес приложения; ключи хранятся в его переменных окружения.
   ============================================================ */

window.YooKassaConfig = {
    /* ---------- РЕЖИМ 1: готовые ссылки из личного кабинета ---------- */
    LINKS: {
        month: 'ВСТАВЬТЕ_ССЫЛКУ_199',
        year:  'ВСТАВЬТЕ_ССЫЛКУ_1490'
    },

    /* ---------- РЕЖИМ 2: адрес сервера (не обязательно) ----------
       Cloudflare Workers: https://....workers.dev
       Любой другой сервер с таким же ответом тоже подойдёт. */
    WORKER_URL: 'https://shy-grass-983c.linakoroleva35.workers.dev',

    /* Куда вернуть покупателя после оплаты.
       Для РЕЖИМА 1 этот же адрес нужно указать при создании счёта
       в личном кабинете ЮKassa (поле «Ссылка для возврата»). */
    RETURN_PATH: '/aminah/settings.html?payment=success',

    PLANS: {
        month: { value: '199.00',  title: 'AMANAH Premium · 1 месяц' },
        year:  { value: '1490.00', title: 'AMANAH Premium · 12 месяцев' }
    },

    isLink: function (v) {
        var s = String(v || '').trim();
        return /^https:\/\//.test(s) && s.indexOf('ВСТАВЬТЕ') < 0;
    },
    linksReady: function () {
        return this.isLink(this.LINKS.month) || this.isLink(this.LINKS.year);
    },
    workerReady: function () {
        return this.isLink(this.WORKER_URL);
    },
    /* Приоритет у готовых ссылок — они проще и не требуют сервера */
    mode: function () {
        if (this.linksReady()) return 'links';
        if (this.workerReady()) return 'worker';
        return 'none';
    },
    isConfigured: function () { return this.mode() !== 'none'; }
};
