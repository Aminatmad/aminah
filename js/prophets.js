/* ============================================================
   AMANAH · «Пророки» — лента из 25 пророков, упомянутых в Коране
   Строит извилистую SVG-линию, равные маркеры и модалку-заглушку.
   Имена локализованы: RU / EN / AR.
   Адам и остальные 23 пророка ведут на свои карты глав (prophet.html),
   Мухаммад ﷺ (25-й) — на seerah.html. Порядок карт — из prophet-maps.js.
   ============================================================ */
(function (window, document) {
    'use strict';

    /* 25 пророков в хронологическом порядке */
    var PROPHETS = [
        { ru: 'Адам',       en: 'Adam',       ar: 'آدم' },
        { ru: 'Нух',        en: 'Noah',       ar: 'نوح' },
        { ru: 'Идрис',      en: 'Idris',      ar: 'إدريس' },
        { ru: 'Худ',        en: 'Hud',        ar: 'هود' },
        { ru: 'Салих',      en: 'Salih',      ar: 'صالح' },
        { ru: 'Ибрахим',    en: 'Abraham',    ar: 'إبراهيم' },
        { ru: 'Лут',        en: 'Lot',        ar: 'لوط' },
        { ru: 'Исмаил',     en: 'Ishmael',    ar: 'إسماعيل' },
        { ru: 'Исхак',      en: 'Isaac',      ar: 'إسحاق' },
        { ru: 'Якуб',       en: 'Jacob',      ar: 'يعقوب' },
        { ru: 'Юсуф',       en: 'Joseph',     ar: 'يوسف' },
        { ru: 'Айюб',       en: 'Job',        ar: 'أيوب' },
        { ru: 'Шуайб',      en: 'Shuayb',     ar: 'شعيب' },
        { ru: 'Муса',       en: 'Moses',      ar: 'موسى' },
        { ru: 'Харун',      en: 'Aaron',      ar: 'هارون' },
        { ru: 'Юнус',       en: 'Jonah',      ar: 'يونس' },
        { ru: 'Давуд',      en: 'David',      ar: 'داود' },
        { ru: 'Сулейман',   en: 'Solomon',    ar: 'سليمان' },
        { ru: 'Ильяс',      en: 'Elijah',     ar: 'إلياس' },
        { ru: 'Аль-Яса',    en: 'Elisha',     ar: 'اليسع' },
        { ru: 'Закария',    en: 'Zechariah',  ar: 'زكريا' },
        { ru: 'Яхья',       en: 'John',       ar: 'يحيى' },
        { ru: 'Зуль-Кифль', en: 'Dhul-Kifl',  ar: 'ذو الكفل' },
        { ru: 'Иса',        en: 'Jesus',      ar: 'عيسى' },
        { ru: 'Мухаммад',   en: 'Muhammad',   ar: 'محمد' }
    ];

    var STEP = 132;      // равный промежуток между точками (px)
    var TOP = 66;        // отступ сверху (px)
    var BOTTOM = 140;    // запас снизу, чтобы карточка Мухаммада ﷺ не обрезалась
    var openIndex = -1;
    var currentAmp = null;   // последняя рассчитанная амплитуда (для перерисовки при повороте экрана)

    function t(key, vars, fallback) {
        if (typeof window.T === 'function') return window.T(key, vars, fallback);
        return fallback != null ? fallback : key;
    }

    function lang() {
        return (window.I18N && typeof window.I18N.getLang === 'function')
            ? window.I18N.getLang() : 'ru';
    }

    function $(id) { return document.getElementById(id); }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function nameOf(p) { return p[lang()] || p.ru; }

    function honorLabel(i) {
        if (i === PROPHETS.length - 1) return 'ﷺ';
        var l = lang();
        if (l === 'en') return 'peace be upon him';
        if (l === 'ar') return 'عليه السلام';
        return 'мир ему';
    }

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    /* ---------- Геометрия линии ----------
       Амплитуда изгиба считается от реальной ширины ленты, а не фиксируется:
       на узком экране (375px) плашка шириной ~230px не должна выходить за
       края .prophets-feed (у него overflow:hidden). Берём максимальное
       отклонение центра от середины, при котором плашка ещё целиком внутри.
       На широком экране получается те же 26%, что и раньше. */
    function amplitude() {
        var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
        var rail = $('prophets-rail');
        var w = rail ? rail.getBoundingClientRect().width : vw;
        if (!w || w < 1) w = vw;
        var mobile = vw <= 560;
        var half = mobile ? 115 : 160;   // половина максимальной ширины плашки
        var margin = 14;                 // запас до края ленты
        var dev = Math.max(0, w / 2 - half - margin);
        return Math.max(4, Math.min(26, (dev / w) * 100));
    }

    function points() {
        var amp = amplitude();
        currentAmp = amp;
        return PROPHETS.map(function (p, i) {
            /* плавная синусоида: извилистая, но без резких переломов */
            return { x: 50 + amp * Math.sin(i * 0.72 + 0.35), y: TOP + i * STEP };
        });
    }

    function pathD(pts) {
        var d = 'M ' + pts[0].x.toFixed(2) + ' ' + pts[0].y;
        for (var i = 1; i < pts.length; i++) {
            var a = pts[i - 1], b = pts[i];
            var my = ((a.y + b.y) / 2).toFixed(2);
            d += ' C ' + a.x.toFixed(2) + ' ' + my + ', ' +
                 b.x.toFixed(2) + ' ' + my + ', ' +
                 b.x.toFixed(2) + ' ' + b.y;
        }
        return d;
    }

    /* ---------- Отрисовка ленты ---------- */
    function render() {
        var rail = $('prophets-rail');
        var stops = $('prophets-stops');
        if (!rail || !stops) return;

        var H = TOP + (PROPHETS.length - 1) * STEP + BOTTOM;
        rail.style.height = H + 'px';

        var pts = points();
        var d = pathD(pts);
        var svg = $('prophets-line');
        if (svg) {
            svg.setAttribute('viewBox', '0 0 100 ' + H);
            svg.setAttribute('preserveAspectRatio', 'none');
            ['prophets-line-glow', 'prophets-line-main', 'prophets-line-dash'].forEach(function (id) {
                var el = $(id);
                if (el) el.setAttribute('d', d);
            });
        }

        var html = PROPHETS.map(function (p, i) {
            var pt = pts[i];
            var name = nameOf(p);
            return '<button class="prophet-stop" type="button" data-prophet="' + i + '"' +
                ' style="left:' + pt.x.toFixed(2) + '%; top:' + pt.y + 'px; --i:' + i + '"' +
                ' aria-label="' + esc(pad(i + 1) + '. ' + name + ' (' + honorLabel(i) + ')') + '">' +
                    '<span class="prophet-plate">' +
                        '<span class="prophet-plate__pin" aria-hidden="true"></span>' +
                        '<span class="prophet-plate__num">' + pad(i + 1) + '</span>' +
                        '<span class="prophet-plate__body">' +
                            '<span class="prophet-plate__name">' + esc(name) + '</span>' +
                            '<span class="prophet-plate__honor">' + esc(honorLabel(i)) + '</span>' +
                        '</span>' +
                        '<svg class="prophet-plate__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
                    '</span>' +
                '</button>';
        }).join('');
        stops.innerHTML = html;

        document.title = t('page.prophetsTitle', null, 'AMANAH — Пророки');
        if (openIndex >= 0) fillModal(openIndex);
    }

    /* ---------- Карты глав остальных 24 пророков ----------
       Порядок берём из единого списка js/prophet-maps.js, чтобы
       номера плашек и ключи карт никогда не расходились. */
    function maps() { return window.PROPHET_MAPS || null; }
    function prophetKey(i) {
        var b = maps();
        return (b && b.order && b.order[i]) ? b.order[i] : 'adam';
    }
    function hasMap(i) {
        var b = maps();
        return !!(b && b.maps && b.maps[prophetKey(i)]);
    }
    /* ---------- Позиция списка пророков ----------
       Уходим на карту пророка / в Сиру и возвращаемся — чтобы не оказаться
       в самом начале, а остаться там, до куда долистали. */
    function saveListScroll() {
        try { sessionStorage.setItem('sira_list_scroll', String(window.scrollY || window.pageYOffset || 0)); } catch (e) {}
    }
    function restoreListScroll() {
        try {
            const v = sessionStorage.getItem('sira_list_scroll');
            if (v !== null) {
                sessionStorage.removeItem('sira_list_scroll');
                const top = parseInt(v, 10) || 0;
                requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, top)));
            }
        } catch (e) {}
    }
    function openProphetMap(key) {
        saveListScroll();
        window.location.href = 'prophet.html?p=' + encodeURIComponent(key);
    }

    /* ---------- 25-й пророк открывает старую интерактивную карту Сиры ---------- */
    function openSeerah() {
        saveListScroll();
        window.location.href = 'seerah.html';
    }

    /* ---------- Модальное окно ---------- */
    function fillModal(i) {
        var p = PROPHETS[i];
        if (!p) return;
        var name = nameOf(p);
        /* В русской заглушке последнее имя лучше звучит в родительном падеже */
        var stubName = (i === PROPHETS.length - 1 && lang() === 'ru') ? 'Мухаммада ﷺ' : name;
        var num = $('prophets-modal-num');
        var title = $('prophets-modal-title');
        var honor = $('prophets-modal-honor');
        var stub = $('prophets-modal-stub');
        if (num) num.textContent = pad(i + 1) + ' / ' + PROPHETS.length;
        if (title) title.textContent = name;
        if (honor) honor.textContent = honorLabel(i);
        if (stub) {
            stub.textContent = t('prophets.stubSoon', { name: stubName },
                'История жизни пророка ' + stubName + ' скоро появится');
        }
    }

    function open(i) {
        openIndex = i;
        fillModal(i);
        var m = $('prophets-modal');
        if (m) m.classList.add('active');
        var closeBtn = $('prophets-modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function close() {
        var m = $('prophets-modal');
        if (m) m.classList.remove('active');
        openIndex = -1;
    }

    /* ---------- Параллакс заднего плана ----------
       Разные слои двигаются с разной скоростью (коэффициенты в CSS),
       поэтому фон ощущается «позади» ленты и имеет объём. */
    function initParallax() {
        var backdrop = document.querySelector('.prophets-backdrop');
        var feed = document.querySelector('.prophets-feed');
        if (!backdrop || !feed) return;
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        } catch (e) { /* ignore */ }

        var ticking = false;
        function update() {
            ticking = false;
            var y = window.pageYOffset || window.scrollY || 0;
            var top = feed.getBoundingClientRect().top + y;
            var px = Math.max(-60, Math.min(60, (y - top) * 0.055));
            backdrop.style.setProperty('--parallax', px.toFixed(1) + 'px');
        }
        function onScroll() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        update();
    }

    /* ---------- Привязка ---------- */
    function bind() {
        var stops = $('prophets-stops');
        if (stops) {
            stops.addEventListener('click', function (e) {
                var btn = e.target.closest ? e.target.closest('[data-prophet]') : null;
                if (!btn) return;
                var i = parseInt(btn.getAttribute('data-prophet'), 10);
                if (isNaN(i)) return;
                /* 1–24 -> карта глав своего пророка; 25-й (Мухаммад ﷺ)
                   -> карта Сиры. Если данных нет, остаётся старая заглушка. */
                if (i === PROPHETS.length - 1) openSeerah();
                else if (hasMap(i)) openProphetMap(prophetKey(i));
                else open(i);
            });
        }

        var modal = $('prophets-modal');
        if (modal) {
            modal.addEventListener('click', function (e) {
                if (e.target === modal) close();
            });
        }
        var closeBtn = $('prophets-modal-close');
        if (closeBtn) closeBtn.addEventListener('click', close);

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') close();
        });
        /* При повороте телефона / изменении ширины пересчитываем амплитуду,
           чтобы плашки снова оставались внутри ленты. */
        var resizePending = false;
        window.addEventListener('resize', function () {
            if (resizePending) return;
            resizePending = true;
            window.requestAnimationFrame(function () {
                resizePending = false;
                var a = amplitude();
                if (currentAmp === null || Math.abs(a - currentAmp) > 0.4) render();
            });
        }, { passive: true });
        document.addEventListener('amanah:languagechange', render);
    }

    function init() {
        bind();
        render();
        initParallax();
        restoreListScroll();
    }

    window.Prophets = {
        open: open,
        close: close,
        render: render,
        list: PROPHETS,
        points: points,
        parallax: initParallax,
        openProphetMap: openProphetMap,
        openSeerah: openSeerah
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
