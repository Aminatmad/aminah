/* ============================================================
   AMANAH · карты историй пророков — ДАННЫЕ (скелет)
   ------------------------------------------------------------
   Это только названия глав (оглавление), без текстов уроков.
   Каждая строка локализована: RU / EN / AR (как PROPHETS в prophets.js).
   У каждого пророка СВОЁ число точек — по числу логических глав его истории,
   а не по раз и навсегда заданному числу. Порядок идёт по списку историй
   пророков; в конце — Мухаммад ﷺ (у него отдельная карта seerah.html).
   Список открытый: сколько историй добавим, столько глав и точек и будет.
   Точки ВСЕ бесплатные:
   замков и PRO-меток нет. Названия глав видны сразу на карте.
   ============================================================ */
(function (window) {
    'use strict';

    function C(ru, en, ar) { return { ru: ru, en: en, ar: ar }; }

    /* Одно и то же упоминание у всех пророков, кроме Мухаммада ﷺ */
    var HONOR = C('мир ему', 'peace be upon him', 'عليه السلام');

    /* Порядок совпадает со списком историй пророков в js/prophets.js,
       без Мухаммада ﷺ (у него отдельная карта seerah.html).
       Список открытый: новых пророков добавляем по мере новых файлов. */
    var ORDER = [
        'adam',
        'nuh',
        'hud',
        'salih',
        'ibrahim'
    ];

    var MAPS = {
        adam: {
            name: C("Адам", "Adam", "آدم"), honor: HONOR,
            /* 26 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("Прежде всякого начала", "Before All Beginnings", "قبل كل بداية"),
                C("Трон и Подножие", "The Throne and the Footstool", "العرش والكرسي"),
                C("Трость и Хранимая Скрижаль", "The Pen and the Preserved Tablet", "القلم واللوح المحفوظ"),
                C("Пятьдесят тысяч лет", "Fifty Thousand Years", "خمسون ألف سنة"),
                C("Небо и земля были единым целым", "Heaven and Earth Were One", "كانت السماوات والأرض رتقاً"),
                C("Джинны и ангелы до Адама", "The Jinn and the Angels Before Adam", "الجن والملائكة قبل آدم"),
                C("Весть о наместнике", "The News of a Vicegerent", "نبأ الخليفة"),
                C("Почва со всей земли", "Soil from Every Part of the Earth", "تربة من كل الأرض"),
                C("Вдуновение духа", "The Breathing of the Spirit", "نفخ الروح"),
                C("Поклон ангелов", "The Prostration of the Angels", "سجود الملائكة"),
                C("Отказ Иблиса", "Iblis Refuses", "امتناع إبليس"),
                C("Отсрочка до дня воскрешения", "Respite Until the Day of Resurrection", "الإنظار إلى يوم البعث"),
                C("Вызов с четырёх сторон", "The Challenge from Four Directions", "التحدي من الجهات الأربع"),
                C("Приветствие и потомство", "The Greeting and the Descendants", "التحية والذرية"),
                C("Обучение именам", "The Teaching of the Names", "تعليم الأسماء"),
                C("Хавва и вселение в Рай", "Hawwa and the Entry into Paradise", "حواء ودخول الجنة"),
                C("Нашёптывание у дерева", "The Whisper at the Tree", "الوسوسة عند الشجرة"),
                C("Грехопадение", "The Fall", "الخطيئة"),
                C("Покаяние принято", "Repentance Accepted", "قبول التوبة"),
                C("Нисхождение на землю", "The Descent to Earth", "النزول إلى الأرض"),
                C("Милость, опередившая гнев", "Mercy That Outran Wrath", "رحمة سبقت الغضب"),
                C("Ремесло и завет с потомством", "Craft and the Covenant with the Descendants", "الصنعة وميثاق الذرية"),
                C("Сыновья Адама", "The Sons of Adam", "أبناء آدم"),
                C("Первое убийство", "The First Murder", "أول قتل"),
                C("Шис и смерть Адама", "Shith and the Death of Adam", "شيث ووفاة آدم"),
                C("Десять веков и идолы", "Ten Centuries and the Idols", "عشرة قرون والأصنام")
            ]
        },

        nuh: {
            name: C("Нух", "Noah", "نوح"), honor: HONOR,
            /* 14 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("Первый посланник", "The First Messenger", "أول رسول"),
                C("Призыв к единобожию", "The Call to Monotheism", "الدعوة إلى التوحيد"),
                C("Нрав посланника", "The Character of the Messenger", "خلق الرسول"),
                C("Три сословия", "The Three Estates", "الطبقات الثلاث"),
                C("Девятьсот пятьдесят лет", "Nine Hundred and Fifty Years", "تسعمائة وخمسون سنة"),
                C("Упрёки и упование", "Reproaches and Trust", "الاعتراضات والتوكل"),
                C("Мольба о народе", "The Plea for His People", "دعاؤه لقومه"),
                C("Повеление строить ковчег", "The Command to Build the Ark", "الأمر بصنع الفلك"),
                C("По паре от каждого вида", "A Pair of Every Kind", "من كل زوجين اثنين"),
                C("Вода из печи", "Water from the Oven", "فار التنور"),
                C("Потоп", "The Flood", "الطوفان"),
                C("Сын Нуха", "The Son of Nuh", "ابن نوح"),
                C("Ковчег на Джудий", "The Ark upon Judi", "الفلك على الجودي"),
                C("После потопа", "After the Flood", "ما بعد الطوفان")
            ]
        },

        hud: {
            name: C("Худ", "Hud", "هود"), honor: HONOR,
            /* 12 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("От Нуха к Аду", "From Nuh to Ad", "من نوح إلى عاد"),
                C("Худ послан к адитам", "Hud Sent to the Adites", "هود إلى عاد"),
                C("Призыв к единобожию", "The Call to Monotheism", "الدعوة إلى التوحيد"),
                C("Обвинения и соблазн", "Accusations and Temptation", "الاتهامات والإغراء"),
                C("Благословение силы", "The Blessing of Strength", "نعمة القوة"),
                C("Отречение от идолов", "Renouncing the Idols", "البراءة من الأصنام"),
                C("Обычаи предков", "The Ways of the Forefathers", "سنن الآباء"),
                C("Вызов: яви нам наказание", "Bring the Punishment", "ائتنا بما تعدنا"),
                C("Три года без дождя", "Three Years Without Rain", "ثلاث سنوات بلا مطر"),
                C("Делегация в Мекку", "The Delegation to Makkah", "الوفد إلى مكة"),
                C("Семь ночей и восемь дней", "Seven Nights and Eight Days", "سبع ليال وثمانية أيام"),
                C("Спасение верующих", "The Believers Saved", "نجاة المؤمنين")
            ]
        },

        salih: {
            name: C("Салих", "Salih", "صالح"), honor: HONOR,
            /* 14 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("После адитов: самудяне", "After the Adites: Thamud", "بعد عاد: ثمود"),
                C("Салих послан к самудянам", "Salih Sent to Thamud", "صالح إلى ثمود"),
                C("Напоминание о народе Ад", "Remembering the People of Ad", "ذكرى قوم عاد"),
                C("Искушение положением", "The Temptation of Status", "إغراء المنصب"),
                C("Вера слабых и спесь знати", "The Faith of the Weak", "إيمان الضعفاء"),
                C("Вызов у скалы", "The Challenge at the Rock", "التحدي عند الصخرة"),
                C("Верблюдица из скалы", "The She-Camel from the Rock", "الناقة من الصخرة"),
                C("Не прикасайтесь к ней", "Do Not Touch Her", "لا تمسوها بسوء"),
                C("Пророчество о ребёнке", "The Prophecy of a Child", "نبأ الغلام"),
                C("Заговор девятерых", "The Plot of the Nine", "مكر التسعة"),
                C("Убийство верблюдицы", "The Killing of the She-Camel", "عقر الناقة"),
                C("Три дня", "Three Days", "ثلاثة أيام"),
                C("Крик и молния", "The Cry and the Lightning", "الصيحة والصاعقة"),
                C("Проклятая земля", "The Cursed Land", "الأرض الملعونة")
            ]
        },

        ibrahim: {
            name: C("Ибрахим", "Abraham", "إبراهيم"), honor: HONOR,
            /* 10 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("Эпоха Нимрода", "The Age of Nimrod", "عصر النمرود"),
                C("Отец Азар и мальчик", "Azar the Father and the Boy", "آزر والغلام"),
                C("Батюшка", "My Father", "يا أبت"),
                C("Боюсь за тебя", "I Fear for You", "أخاف عليك"),
                C("Звезда, луна, солнце", "Star, Moon and Sun", "الكوكب والقمر والشمس"),
                C("Отречение от светил", "Renouncing the Lights", "البراءة من الكواكب"),
                C("Отцы и предки", "The Forefathers", "الآباء والأجداد"),
                C("Сара и Лут", "Sara and Lut", "سارة ولوط"),
                C("Топор над идолами", "The Axe upon the Idols", "الفأس على الأصنام"),
                C("Что скажет народ", "What the People Will Say", "ماذا يقول القوم")
            ]
        }
    };

    window.PROPHET_MAPS = {
        order: ORDER,
        maps: MAPS
    };
})(window);
