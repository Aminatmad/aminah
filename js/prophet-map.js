/* ============================================================
   AMANAH · карта истории ОДНОГО пророка + вид главы
   ------------------------------------------------------------
   Тот же интерфейс, что и у ленты «Пророков»: извилистая SVG-линия,
   атмосферный фон, плашки, параллакс. Отличия:
   • точек столько, сколько логических глав в истории пророка;
   • названия глав ВСЕГДА видны прямо на карте, рядом с точкой (оглавление);
   • все точки бесплатны — замков, PRO-меток и проверок подписки нет.
   По нажатию открывается вид главы: наставление, живой рассказ с
   цитатами аятов, связка со следующей главой, кнопки Назад / Далее.
   В последней главе «Далее» ведёт на карту СЛЕДУЮЩЕГО пророка,
   а для последнего в списке — на seerah.html (Мухаммад ﷺ).
   Главы без контента показывают честную заглушку.
   Данные карты: js/prophet-maps.js; тексты: js/prophet-chapters.js.
   ============================================================ */
(function (window, document) {
    'use strict';

    var STEP = 132;      // равный промежуток между точками (px)
    var TOP = 66;        // отступ сверху (px)
    var BOTTOM = 140;    // запас снизу, чтобы последняя плашка не обрезалась

    var openIndex = -1;
    var currentAmp = null;
    var mapKey = 'adam';
    var mapTitle = '';

    function t(key, vars, fallback) {
        return (typeof window.T === 'function')
            ? window.T(key, vars, fallback)
            : (fallback != null ? fallback : key);
    }

    function lang() {
        return (window.I18N && typeof window.I18N.getLang === 'function')
            ? window.I18N.getLang() : 'ru';
    }

    /* L()-подобный выбор строки из объекта { ru, en, ar } с откатом на RU */
    function pick(o) {
        if (o == null) return '';
        if (typeof o === 'string') return o;
        return o[lang()] || o.ru || o.en || o.ar || '';
    }

    function $(id) { return document.getElementById(id); }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function bundle() { return window.PROPHET_MAPS || { order: [], maps: {} }; }
    function content() {
        var all = window.PROPHET_CHAPTERS;
        return (all && all[mapKey]) ? all[mapKey] : null;
    }
    function chapterData(i) {
        var c = content();
        return c ? c[i + 1] : null;   // ключи глав в данных 1-based
    }

    /* Следующий пророк в «книге»: по единому списку ORDER.
       null означает, что мы на последней карте перед Мухаммадом ﷺ. */
    function nextProphetKey() {
        var order = bundle().order;
        var idx = order.indexOf(mapKey);
        return (idx >= 0 && idx < order.length - 1) ? order[idx + 1] : null;
    }
    function nextProphetName() {
        var k = nextProphetKey();
        if (!k) return 'Мухаммад ﷺ';
        var m = bundle().maps[k];
        return m ? pick(m.name) : k;
    }

    /* Ключ пророка: ?p=adam или ?id=1 (номер в открытом списке пророков). */
    function resolveKey() {
        var params = new URLSearchParams(window.location.search);
        var p = params.get('p');
        if (p) return p;
        var id = parseInt(params.get('id'), 10);
        if (!isNaN(id) && id >= 1 && id <= bundle().order.length) {
            return bundle().order[id - 1];
        }
        return 'adam';
    }

    function data() { return bundle().maps[mapKey] || null; }
    function chapters() { var d = data(); return d && d.chapters ? d.chapters : []; }

    /* ---------- Геометрия линии ----------
       Амплитуда считается от реальной ширины ленты: на узком экране
       плашка шириной ~230px должна оставаться внутри .prophets-feed. */
    function amplitude() {
        var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
        var rail = $('prophets-rail');
        var w = rail ? rail.getBoundingClientRect().width : vw;
        if (!w || w < 1) w = vw;
        var mobile = vw <= 560;
        var half = mobile ? 115 : 160;
        var margin = 14;
        var dev = Math.max(0, w / 2 - half - margin);
        return Math.max(4, Math.min(26, (dev / w) * 100));
    }

    function points(n) {
        var amp = amplitude();
        currentAmp = amp;
        var out = [];
        for (var i = 0; i < n; i++) {
            out.push({ x: 50 + amp * Math.sin(i * 0.72 + 0.35), y: TOP + i * STEP });
        }
        return out;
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

    function arrow() {
        return '<svg class="prophet-plate__arrow" viewBox="0 0 24 24" fill="none" ' +
            'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" ' +
            'stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    }

    /* ---------- Отрисовка ---------- */
    function render() {
        var rail = $('prophets-rail');
        var stops = $('prophets-stops');
        if (!rail || !stops) return;

        var d = data();
        var list = chapters();
        var n = list.length;
        var hero = $('prophet-map-title');
        var sub = $('prophet-map-subtitle');
        var count = $('prophet-map-count');
        var empty = $('prophet-map-empty');
        var emptyText = $('prophet-map-empty-text');
        var feed = document.querySelector('.prophets-feed');
        var hint = document.querySelector('.prophets-tap-hint');

        var name = d ? pick(d.name) : '';
        var honor = d ? pick(d.honor) : '';
        var badge = document.querySelector('.prophet-map-hero .prophets-hero__count');

        /* Пророк без данных: честная заглушка вместо «пустой» карты.
           Прячем счётчик и подзаголовок, чтобы не писать «0 глав». */
        if (!n) {
            if (hero) hero.textContent = t('prophetMap.soonTitle', null, 'Карта пророка');
            if (sub) sub.hidden = true;
            if (badge) badge.hidden = true;
            rail.style.height = '0px';
            stops.innerHTML = '';
            if (feed) feed.hidden = true;
            if (hint) hint.hidden = true;
            if (emptyText) emptyText.textContent = t('prophetMap.soon', null,
                'Карта этого пророка скоро появится');
            if (empty) empty.hidden = false;
            mapTitle = 'AMANAH — ' + (hero ? hero.textContent : t('page.prophetMapTitle', null, 'История пророка'));
            document.title = mapTitle;
            return;
        }

        if (hero) hero.textContent = t('prophetMap.heroTitle', { name: name },
            'История пророка ' + name) + ' (' + honor + ')';
        if (sub) {
            sub.hidden = false;
            sub.textContent = t('prophetMap.heroSubtitle', { count: n },
                n + ' глав · все главы бесплатны');
        }
        if (badge) badge.hidden = false;
        if (count) count.textContent = String(n);
        mapTitle = 'AMANAH — ' + (hero ? hero.textContent : t('page.prophetMapTitle', null, 'История пророка'));
        document.title = mapTitle;

        if (feed) feed.hidden = false;
        if (hint) hint.hidden = false;
        if (empty) empty.hidden = true;

        var H = TOP + (n - 1) * STEP + BOTTOM;
        rail.style.height = H + 'px';

        var pts = points(n);
        var path = pathD(pts);
        var svg = $('prophets-line');
        if (svg) {
            svg.setAttribute('viewBox', '0 0 100 ' + H);
            svg.setAttribute('preserveAspectRatio', 'none');
            ['prophets-line-glow', 'prophets-line-main', 'prophets-line-dash'].forEach(function (id) {
                var el = $(id);
                if (el) el.setAttribute('d', path);
            });
        }

        var html = list.map(function (ch, i) {
            var title = pick(ch);
            var pt = pts[i];
            var kicker = t('prophetMap.chapterKicker', { n: pad(i + 1) },
                'Глава ' + pad(i + 1));
            return '<button class="prophet-stop" type="button" data-chapter="' + i + '"' +
                ' style="left:' + pt.x.toFixed(2) + '%; top:' + pt.y + 'px; --i:' + i + '"' +
                ' aria-label="' + esc(kicker + '. ' + title) + '">' +
                    '<span class="prophet-plate prophet-plate--chapter">' +
                        '<span class="prophet-plate__pin" aria-hidden="true"></span>' +
                        '<span class="prophet-plate__num">' + pad(i + 1) + '</span>' +
                        '<span class="prophet-plate__body">' +
                            '<span class="prophet-plate__kicker">' + esc(kicker) + '</span>' +
                            '<span class="prophet-plate__name">' + esc(title) + '</span>' +
                        '</span>' +
                        arrow() +
                    '</span>' +
                '</button>';
        }).join('');

        /* Хвостовой элемент: ни одна глава не становится :last-child,
           поэтому зелёный стиль «печати пророчества» (последняя история)
            на карту глав не попадает. */
        stops.innerHTML = html + '<span class="prophets-stops__tail" aria-hidden="true"></span>';
    }

    /* ---------- Вид главы: наставление → рассказ → связка → навигация ---------- */
    function ayahHtml(a) {
        var l = lang();
        var ar = '<p class="pm-ayah__ar" lang="ar" dir="rtl">' + esc(a.ar) + '</p>';
        var tr;
        if (l === 'ar') {
            /* Арабский оригинал уже перед глазами — перевод не дублируем */
            tr = '<p class="pm-ayah__tr"><span class="pm-ayah__ref">(' + esc(a.ref) + ')</span></p>';
        } else {
            tr = '<p class="pm-ayah__tr">' + esc(a[l] || a.ru) +
                 ' <span class="pm-ayah__ref">(' + esc(a.ref) + ')</span></p>';
        }
        return '<blockquote class="pm-ayah">' + ar + tr + '</blockquote>';
    }

    function hadithHtml(h) {
        var l = lang();
        var label = t('pmch.hadith', null, pick({ ru: 'Хадис', en: 'Hadith', ar: 'حديث' }));
        var ar = '<p class="pm-hadith__ar" lang="ar" dir="rtl">' + esc(h.ar) + '</p>';
        var tr = (l === 'ar')
            ? '<p class="pm-hadith__tr"><span class="pm-hadith__src">(' + esc(h.src) + ')</span></p>'
            : '<p class="pm-hadith__tr">' + esc(h[l] || h.ru) +
              ' <span class="pm-hadith__src">(' + esc(h.src) + ')</span></p>';
        return '<blockquote class="pm-hadith"><span class="pm-hadith__label">' +
               esc(label) + '</span>' + ar + tr + '</blockquote>';
    }

    function renderChapter(i) {
        var list = chapters();
        var ch = list[i];
        var view = $('pm-chapter');
        if (!ch || !view) return;

        var n = list.length;
        var cd = chapterData(i);
        var num = $('pm-chapter-num');
        var title = $('pm-chapter-title');
        var adviceBox = $('pm-advice');
        var adviceText = $('pm-advice-text');
        var story = $('pm-story');
        var bridgeBox = $('pm-bridge');
        var bridgeText = $('pm-bridge-text');
        var prev = $('pm-nav-prev');
        var next = $('pm-nav-next');

        if (num) num.textContent = pad(i + 1) + ' / ' + pad(n);
        if (title) title.textContent = pick(ch);

        if (!cd) {
            /* Глава без текста — честная заглушка, навигация работает */
            if (adviceBox) adviceBox.hidden = true;
            if (bridgeBox) bridgeBox.hidden = true;
            if (story) {
                story.innerHTML = '<div class="pm-empty">' +
                    esc(t('prophetMap.stub', null, 'Текст главы скоро появится')) + '</div>';
            }
        } else {
            if (adviceBox) adviceBox.hidden = false;
            if (adviceText) adviceText.textContent = pick(cd.advice);
            if (story) {
                story.innerHTML = (cd.blocks || []).map(function (b) {
                    if (b.t === 'p') return '<p>' + esc(pick(b.v)) + '</p>';
                    if (b.t === 'ayah') return ayahHtml(b.v);
                    if (b.t === 'hadith') return hadithHtml(b.v);
                    return '';
                }).join('');
            }
            if (bridgeBox) bridgeBox.hidden = false;
            if (bridgeText) bridgeText.textContent = pick(cd.bridge);
        }

        /* На первой главе «Назад» возвращает к оглавлению текущей истории.
           На последней «Далее» ведёт к карте СЛЕДУЮЩЕГО пророка, а не в общий
           список — так истории читаются как одна книга. */
        var prevLabel = (i === 0)
            ? t('pmch.mapShort', null, 'К карте')
            : t('pmch.prev', null, 'Назад');
        var nextLabel = (i === n - 1)
            ? t('pmch.nextProphet', { name: nextProphetName() },
                 'Следующий пророк: ' + nextProphetName())
            : t('pmch.next', null, 'Далее');
        if (prev) {
            prev.innerHTML = '<span class="pm-nav__arrow">←</span><span>' + esc(prevLabel) + '</span>';
            prev.setAttribute('aria-label', prevLabel);
        }
        if (next) {
            next.innerHTML = '<span>' + esc(nextLabel) + '</span><span class="pm-nav__arrow">→</span>';
            next.setAttribute('aria-label', nextLabel);
        }

        document.title = 'AMANAH — ' + pick(ch) + ' (' + (i + 1) + '/' + n + ')';
        var sc = $('pm-chapter-scroll');
        if (sc) sc.scrollTop = 0;
    }

    function openChapter(i) {
        openIndex = i;
        renderChapter(i);
        var v = $('pm-chapter');
        if (v) v.classList.add('active');
        document.documentElement.classList.add('pm-reading');
        var mapBtn = $('pm-chapter-map');
        if (mapBtn) mapBtn.focus();
    }

    function closeChapter() {
        var v = $('pm-chapter');
        if (v) v.classList.remove('active');
        document.documentElement.classList.remove('pm-reading');
        openIndex = -1;
        if (mapTitle) document.title = mapTitle;
    }

    function go(delta) {
        var i = openIndex + delta;
        if (i < 0) { closeChapter(); return; }   // «Назад» на 1-й главе → к карте
        if (i >= chapters().length) {
            /* Конец истории → сразу следующая карта, либо карта
               Пророка Мухаммада ﷺ для последнего в списке. */
            var k = nextProphetKey();
            window.location.href = k
                ? 'prophet.html?p=' + encodeURIComponent(k)
                : 'seerah.html';
            return;
        }
        openChapter(i);
    }

    /* ---------- Параллакс заднего плана ---------- */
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
                var btn = e.target.closest ? e.target.closest('[data-chapter]') : null;
                if (!btn) return;
                var i = parseInt(btn.getAttribute('data-chapter'), 10);
                if (!isNaN(i)) openChapter(i);
            });
        }
        var mapBtn = $('pm-chapter-map');
        if (mapBtn) mapBtn.addEventListener('click', closeChapter);
        var prevBtn = $('pm-nav-prev');
        if (prevBtn) prevBtn.addEventListener('click', function () { go(-1); });
        var nextBtn = $('pm-nav-next');
        if (nextBtn) nextBtn.addEventListener('click', function () { go(1); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeChapter();
        });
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
        document.addEventListener('amanah:languagechange', function () {
            render();                                  // обновить подписи на карте
            if (openIndex >= 0) renderChapter(openIndex); // и открытую главу
        });
    }

    function init() {
        mapKey = resolveKey();
        bind();
        render();
        initParallax();
    }

    window.ProphetMap = {
        open: openChapter,
        close: closeChapter,
        go: go,
        render: render,
        renderChapter: renderChapter,
        key: function () { return mapKey; },
        chapters: chapters,
        points: points,
        parallax: initParallax
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
