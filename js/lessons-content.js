/* ============================================================
   AMANAH · «Знания» — сборщик уроков
   Подключается ПОСЛЕ js/data.js и трёх файлов с контентом,
   ДО js/app.js.

   Формат одного урока:
     { ru: { why, body[], meaning[], proofs[{text,source}], takeaways[] },
       en: {...}, ar: {...} }

   ВАЖНО: мнения учёных НЕ выносятся в отдельный блок и НЕ
   подставляются одинаковым шаблоном. Они вплетены в body/meaning
   самого урока, там, где это уместно по смыслу темы.
   ============================================================ */
(function (window) {
    'use strict';

    var HEADINGS = {
        ru: { lead: 'Почему это важно.', explain: 'Подробное объяснение', meaning: 'Смысл и как это понимать', proofs: 'Доводы из Корана и Сунны', takeaways: 'Практические выводы' },
        en: { lead: 'Why it matters.', explain: 'The topic in detail', meaning: 'Meaning and how to understand it', proofs: 'Evidence from the Quran and Sunnah', takeaways: 'Practical takeaways' },
        ar: { lead: 'لماذا يهمّ هذا؟', explain: 'الشرح المفصّل', meaning: 'المعنى وكيف نفهمه', proofs: 'الأدلة من القرآن والسنة', takeaways: 'خلاصات عملية' }
    };

    function esc(v) {
        return String(v == null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function build(d, lang) {
        if (!d) return '';
        var h = HEADINGS[lang];
        var out = '<p class="lesson-lead"><strong>' + esc(h.lead) + '</strong> ' + esc(d.why || '') + '</p>';
        out += '<h4>' + esc(h.explain) + '</h4>';
        (d.body || []).forEach(function (p) { out += '<p>' + esc(p) + '</p>'; });
        if (d.meaning && d.meaning.length) {
            out += '<h4>' + esc(h.meaning) + '</h4>';
            d.meaning.forEach(function (p) { out += '<p>' + esc(p) + '</p>'; });
        }
        out += '<h4>' + esc(h.proofs) + '</h4>';
        (d.proofs || []).forEach(function (p, i) {
            if (i === 0) {
                out += '<div class="translation">' + esc(p.text) + '</div>' +
                       '<p class="lesson-source">' + esc(p.source) + '</p>';
            } else {
                out += '<div class="hadith-block"><p>' + esc(p.text) + '</p>' +
                       '<div class="source">' + esc(p.source) + '</div></div>';
            }
        });
        out += '<h4>' + esc(h.takeaways) + '</h4><ul>';
        (d.takeaways || []).forEach(function (li) { out += '<li>' + esc(li) + '</li>'; });
        out += '</ul>';
        if (lang === 'ar') out = '<div dir="rtl" lang="ar">' + out + '</div>';
        return out;
    }

    function lessonContent(d) {
        return { ru: build(d.ru, 'ru'), en: build(d.en, 'en'), ar: build(d.ar, 'ar') };
    }

    /* ---- 1. Карта контента из трёх файлов ---- */
    var MAP = {};
    [window.LESSONS_AQEEDAH, window.LESSONS_FIQH, window.LESSONS_SIRA].forEach(function (m) {
        if (m) Object.keys(m).forEach(function (k) { MAP[k] = m[k]; });
    });

    if (typeof sectionsData === 'undefined') return;
    var sections = sectionsData;

    /* ---- 2. Заменяем заглушки у существующих уроков ---- */
    var replaced = 0;
    Object.keys(sections).forEach(function (sid) {
        sections[sid].topics.forEach(function (topic) {
            topic.lessons.forEach(function (lesson) {
                if (MAP[lesson.id]) {
                    lesson.content = lessonContent(MAP[lesson.id]);
                    replaced++;
                }
            });
        });
    });

    /* ---- 3. Новые уроки (title/desc — объекты, L() переведёт) ---- */
    function L(id, title, desc) {
        return { id: id, title: title, desc: desc, isPro: false,
                 content: MAP[id] ? lessonContent(MAP[id]) : { ru: '', en: '', ar: '' } };
    }

    /* Акыда: ширк/нифак + праведные халифы */
    sections[1].topics.push(
        { id: 108, title: { ru: 'Ширк и лицемерие', en: 'Shirk and hypocrisy', ar: 'الشرك والنفاق' }, lessons: [
            L('a8_1',
              { ru: 'Ширк: большой и малый', en: 'Shirk: major and minor', ar: 'الشرك الأكبر والأصغر' },
              { ru: 'Что выводит из Ислама, а что портит дела.', en: 'What takes one out of Islam and what spoils deeds.', ar: 'ما يُخرج من الإسلام وما يُحبط العمل.' }),
            L('a8_2',
              { ru: 'Лицемерие (нифак)', en: 'Hypocrisy (nifaq)', ar: 'النفاق' },
              { ru: 'Как распознать и уберечься.', en: 'How to recognise and guard against it.', ar: 'كيف نعرفه ونتقيه.' })
        ]},
        { id: 109, title: { ru: 'Праведные халифы и акыда', en: 'The Rightly Guided Caliphs and creed', ar: 'الخلفاء الراشدون والعقيدة' }, lessons: [
            L('a8_3',
              { ru: 'Абу Бакр, Умар, Усман, Али (да будет доволен ими Аллах)', en: 'Abu Bakr, Umar, Uthman and Ali (may Allah be pleased with them)', ar: 'أبو بكر وعمر وعثمان وعلي رضي الله عنهم' },
              { ru: 'Как они защищали вероубеждение общины.', en: 'How they protected the creed of the community.', ar: 'كيف حفظوا عقيدة الأمة.' })
        ]}
    );

    /* Фикх: дополняем существующие темы */
    var f202 = sections[2].topics.find(function (t) { return t.id === 202; });
    if (f202) f202.lessons.push(L('f2_8',
        { ru: 'Намаз в пути: каср и джам\'', en: 'Prayer while travelling: qasr and jam\'', ar: 'صلاة المسافر: القصر والجمع' },
        { ru: 'Сокращение и совмещение молитв в пути.', en: 'Shortening and combining prayers when travelling.', ar: 'قصر الصلاة وجمعها في السفر.' }));
    var f204 = sections[2].topics.find(function (t) { return t.id === 204; });
    if (f204) f204.lessons.push(L('f4_4',
        { ru: 'Закят аль-фитр', en: 'Zakat al-fitr', ar: 'زكاة الفطر' },
        { ru: 'Милостыня в конце Рамадана перед Идом.', en: 'The charity at the end of Ramadan before Eid.', ar: 'الصدقة في آخر رمضان قبل العيد.' }));
    var f206 = sections[2].topics.find(function (t) { return t.id === 206; });
    if (f206) f206.lessons.push(L('f6_4',
        { ru: 'Завещание (васия)', en: 'The bequest (wasiyyah)', ar: 'الوصية' },
        { ru: 'Не более трети имущества, после долгов.', en: 'No more than one third, after debts.', ar: 'لا تتجاوز الثلث، بعد الديون.' }));
    sections[2].topics.push(
        { id: 209, title: { ru: 'Мазхабы и следование учёным', en: 'Schools of law and following scholars', ar: 'المذاهب واتباع العلماء' }, lessons: [
            L('f9_1',
              { ru: 'Четыре мазхаба', en: 'The four schools of law', ar: 'المذاهب الأربعة' },
              { ru: 'Почему возникли разногласия в деталях.', en: 'Why details differ between schools.', ar: 'لماذا اختلفت الفروع.' }),
            L('f9_2',
              { ru: 'Как спрашивать учёного', en: 'How to ask a scholar', ar: 'كيف تسأل العالم' },
              { ru: 'Адаб вопроса и границы таклида.', en: 'The etiquette of asking and the limits of taqlid.', ar: 'أدب السؤال وحدود التقليد.' })
        ]}
    );

    /* Сира: ключевые события жизни Пророка ﷺ */
    sections[3].topics.push(
        { id: 308, title: { ru: 'Ключевые события жизни Пророка ﷺ', en: 'Key events in the life of the Prophet ﷺ', ar: 'محطات في حياة النبي ﷺ' }, lessons: [
            L('s8_1',
              { ru: 'До пророчества', en: 'Before prophethood', ar: 'قبل البعثة' },
              { ru: 'Рождение, детство, «Аль-Амин», брак с Хадиджей (да будет доволен ею Аллах).', en: 'Birth, childhood, al-Amin, marriage to Khadijah (may Allah be pleased with her).', ar: 'المولد والنشأة والأمين والزواج من خديجة رضي الله عنها.' }),
            L('s8_2',
              { ru: 'Первое откровение', en: 'The first revelation', ar: 'نزول الوحي أول مرة' },
              { ru: 'Пещера Хира и первые аяты суры 96.', en: 'The cave of Hira and the first verses of Surah 96.', ar: 'غار حراء وأول آيات سورة العلق.' }),
            L('s8_3',
              { ru: 'Хиджра в Медину', en: 'The Hijrah to Medina', ar: 'الهجرة إلى المدينة' },
              { ru: 'Переселение и братство мухаджиров и ансаров.', en: 'The migration and the brotherhood of Muhajirun and Ansar.', ar: 'الهجرة والمؤاخاة بين المهاجرين والأنصار.' }),
            L('s8_4',
              { ru: 'Прощальный хадж и кончина ﷺ', en: 'The Farewell Hajj and his passing ﷺ', ar: 'حجة الوداع ووفاته ﷺ' },
              { ru: 'Прощальная хутба и завершение миссии.', en: 'The Farewell Sermon and the completion of the mission.', ar: 'خطبة الوداع واكتمال الرسالة.' })
        ]}
    );

    /* ---------- 4. Строгий логический порядок тем ----------
       Порядок задаётся здесь одним списком: сначала вводные темы, затем
       основные, в конце — углубления и дополнительные разделы.
       ID тем и уроков НЕ меняются, поэтому прогресс, ссылки openTopic(id)
       и кнопки «Назад/Далее» (они считаются по topic.lessons) остаются целыми.
       Если позже добавят новую тему, она не потеряется: попадёт в конец. */
    var TOPIC_ORDER = {
        1: [100, 105, 101, 102, 104, 103, 106, 107, 108, 109],   // Акыда
        2: [208, 201, 202, 204, 203, 205, 206, 207, 209],         // Фикх
        3: [301, 302, 304, 308, 305, 307, 303, 306]               // Сира
    };
    Object.keys(TOPIC_ORDER).forEach(function (sid) {
        if (!sections[sid]) return;
        var byId = {};
        sections[sid].topics.forEach(function (t) { byId[t.id] = t; });
        var sorted = [];
        TOPIC_ORDER[sid].forEach(function (id) {
            if (byId[id]) { sorted.push(byId[id]); delete byId[id]; }
        });
        Object.keys(byId).forEach(function (id) { sorted.push(byId[id]); });
        sections[sid].topics = sorted;
    });

    window.AMANAH_LESSONS_READY = { replaced: replaced, total: Object.keys(MAP).length };
})(window);
