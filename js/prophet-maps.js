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
        'ibrahim',
        'lut'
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
            /* 58 глав; список открытый — добавляем по мере файлов */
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
                C("Что скажет народ", "What the People Will Say", "ماذا يقول القوم"),
                C("Осколки на празднике", "Shards at the Feast", "شظايا في يوم العيد"),
                C("Суд перед толпой", "Trial Before the Crowd", "محاكمة أمام الجموع"),
                C("Проблеск здравомыслия", "A Flash of Sanity", "وميض من العقل"),
                C("Они не разговаривают", "They Cannot Speak", "إنها لا تنطق"),
                C("Спор о Господе", "The Argument About the Lord", "الجدال في الرب"),
                C("Солнце с запада", "The Sun from the West", "الشمس من المغرب"),
                C("Месяц дров", "A Month of Firewood", "شهر من الحطب"),
                C("Вопрос Джибраила", "Gabriel's Question", "سؤال جبريل"),
                C("У самого пекла", "At the Edge of the Pit", "على حافة الجحيم"),
                C("Достаточно мне Аллаха", "Allah is enough for me", "حسبي الله"),
                C("Огонь стал прохладой", "The fire turned cool", "صارت النار برداً"),
                C("Отец, мать и долгие дни", "A father, a mother, and long days", "أبٌ وأمٌّ وأيامٌ طوال"),
                C("Жертва, которую не приняли", "An offering refused", "قربانٌ لم يُقبل"),
                C("Между нами преграда", "A barrier between us", "بيننا حاجزٌ"),
                C("Армия против горстки", "An army against a handful", "جيشٌ على ثلّةٍ قليلة"),
                C("Мошка во дворце", "The gnat in the palace", "البعوضة في القصر"),
                C("Дорога в благословенную землю", "The road to the blessed land", "الطريق إلى الأرض المباركة"),
                C("Она сестра мне", "She is my sister", "هي أختي"),
                C("Три приступа во дворце", "Three Attacks in the Palace", "ثلاث نوبات في القصر"),
                C("Возвращение с Агарью", "Returning with Hajar", "العودة بهاجر"),
                C("Колодец в Сабе", "The Well at Saba", "البئر في سابا"),
                C("Исмаил и ревность Сары", "Ismail and Sarah's Jealousy", "إسماعيل وغيرة سارة"),
                C("На кого ты нас оставляешь?", "To Whom Do You Leave Us?", "على من تتركنا؟"),
                C("Аллах не бросит нас", "Allah Will Not Forsake Us", "لن يتركنا الله"),
                C("Мольба на возвышенности", "The Prayer on the Rise", "الدعاء على الرابية"),
                C("Семь пробегов между холмами", "Seven Runs Between the Hills", "سبع جولات بين التلين"),
                C("Вода Замзам", "The Water of Zamzam", "ماء زمزم"),
                C("Джурхум и язык Исмаила", "Jurhum and Ismail's Tongue", "جرهم ولسان إسماعيل"),
                C("Сын, данный под старость", "The Long-Awaited Son", "ابنٌ وُهب على كبر"),
                C("Трое перед Иблисом", "Three Hearts Before Iblis", "ثلاثة أمام إبليس"),
                C("Делай, что тебе велено", "Do What You Are Commanded", "افعل ما تؤمر"),
                C("Просьбы перед ножом", "Requests Before the Knife", "وصايا الصبي قبل السكين"),
                C("Нож не режет", "The Knife Would Not Cut", "السكين لا تقطع"),
                C("Овен вместо сына", "A Ram in His Place", "كبشٌ مكان الابن"),
                C("Первый порог двери", "The First Threshold", "العتبة الأولى"),
                C("Порог, который укрепляют", "The Threshold to Keep", "عتبةٌ تُثبَّت"),
                C("Исмаил становится пророком", "Ismail becomes a prophet", "يصير إسماعيل نبياً"),
                C("Телёнок, которого не тронули", "The calf no one touched", "العجل الذي لم يُمسّ"),
                C("Смех Сары", "Sarah laughs", "ضحكة سارة"),
                C("Вторая миссия гостей", "The guests' second mission", "المهمة الثانية للضيوف"),
                C("Исхак, Исав и Якуб", "Ishaq, Isaw and Yaqub", "إسحاق وعيسو ويعقوب"),
                C("Веление строить Дом", "The command to build the House", "الأمر ببناء البيت"),
                C("Ветер и древний фундамент", "The wind and the ancient foundation", "الريح والأساس القديم"),
                C("Поднимаем основание Дома", "Raising the foundations of the House", "رفع قواعد البيت"),
                C("Камень под ногами", "The stone beneath his feet", "الحجر تحت قدميه"),
                C("Камень в углу", "The stone in the corner", "الحجر في الركن"),
                C("Зов к паломничеству", "The call to pilgrimage", "النداء إلى الحج"),
                C("Первый хадж и свитки", "The first pilgrimage and the scrolls", "الحج الأول والصحف")
            ]
        },

        lut: {
            name: C("Лут", "Lut", "لوط"), honor: HONOR,
            /* 15 глав; список открытый — добавляем по мере файлов */
            chapters: [
                C("Два города у Палестины", "Two towns near Palestine", "مدينتان قرب فلسطين"),
                C("Разбой и сборища", "Highway robbery and gatherings", "قطع الطريق والمجالس"),
                C("Пришлый пророк, три верующих", "A stranger prophet, three believers", "نبيٌّ غريب وثلاثة مؤمنين"),
                C("Изгоните их", "Drive them out", "أخرجوهم"),
                C("Гости у Ибрахима", "Guests at Ibrahim's tent", "ضيوف إبراهيم"),
                C("Счёт до десяти", "Counting down to ten", "العدّ إلى عشرة"),
                C("Кроткое сердце Ибрахима", "Ibrahim's tender heart", "قلب إبراهيم الحليم"),
                C("Миссия к народу Лута", "The mission to Lut's people", "الرسالة إلى قوم لوط"),
                C("Дочь у ворот", "The Daughter at the Gate", "الابنة عند الباب"),
                C("Толпа у дома", "The Crowd at the House", "الزحام حول البيت"),
                C("Мощная опора", "A Strong Support", "الركن الشديد"),
                C("Выход до рассвета", "The Departure Before Dawn", "الخروج قبل الفجر"),
                C("Утро, которое пришло", "The Morning That Came", "الصبح الذي جاء"),
                C("Дорога в Палестину", "The Road to Palestine", "الطريق إلى فلسطين"),
                C("Нить к последнему посланнику", "The Thread to the Final Messenger", "الخيط إلى خاتم المرسلين")
            ]
        }
    };

    window.PROPHET_MAPS = {
        order: ORDER,
        maps: MAPS
    };
})(window);
