/* ============================================================
   AMANAH · карты историй пророков — ДАННЫЕ (скелет)
   ------------------------------------------------------------
   Это только названия глав (оглавление), без текстов уроков.
   Каждая строка локализована: RU / EN / AR (как PROPHETS в prophets.js).
   У каждого пророка СВОЁ число точек — по числу логических событий
   его жизни, а не «ровно 25». Порядок строгий: 24 пророка + Мухаммад ﷺ
   (у него отдельная карта seerah.html). Точки ВСЕ бесплатные:
   замков и PRO-меток нет. Названия глав видны сразу на карте.
   ============================================================ */
(function (window) {
    'use strict';

    function C(ru, en, ar) { return { ru: ru, en: en, ar: ar }; }

    /* Одно и то же упоминание у всех пророков, кроме Мухаммада ﷺ */
    var HONOR = C('мир ему', 'peace be upon him', 'عليه السلام');

    /* Порядок совпадает со списком 25 пророков в js/prophets.js,
       без Мухаммада ﷺ (у него отдельная карта seerah.html). */
    var ORDER = [
        'adam', 'nuh', 'idris', 'hud', 'salih', 'ibrahim', 'lut', 'ismail',
        'ishaq', 'yaqub', 'yusuf', 'ayyub', 'shuayb', 'musa', 'harun',
        'yunus', 'davud', 'sulayman', 'ilyas', 'alyasa', 'zakariya',
        'yahya', 'dhulkifl', 'isa'
    ];

    var MAPS = {
        adam: {
            name: C('Адам', 'Adam', 'آدم'), honor: HONOR,
            /* 11 глав: непрерывный сюжет от сотворения до сыновей */
            chapters: [
                C('Сотворение Адама', 'The creation of Adam', 'خلق آدم'),
                C('Обучение именам', 'The teaching of the names', 'تعليم الأسماء'),
                C('Поклон ангелов', 'The prostration of the angels', 'سجود الملائكة'),
                C('Отказ Иблиса', 'Iblis refuses', 'امتناع إبليس'),
                C('Сотворение Хавы', 'The creation of Hawwa', 'خلق حواء'),
                C('Адам и Хавва в Раю', 'Adam and Hawwa in Paradise', 'آدم وحواء في الجنة'),
                C('Запретное дерево', 'The forbidden tree', 'الشجرة المحرّمة'),
                C('Признание и мольба', 'Admitting the wrong and the plea', 'الاعتراف والدعاء'),
                C('Спуск на землю', 'The descent to earth', 'النزول إلى الأرض'),
                C('Покаяние принято', 'The repentance accepted', 'قبول التوبة'),
                C('Сыновья Адама', 'The sons of Adam', 'ابنا آدم')
            ]
        },
        idris: {
            name: C('Идрис', 'Idris', 'إدريس'), honor: HONOR,
            /* 5 глав */
            chapters: [
                C('Идрис в Коране', 'Idris in the Quran', 'إدريس في القرآن'),
                C('Правдивый пророк', 'A truthful prophet', 'نبي صدّيق'),
                C('В ряду терпеливых', 'Among the patient', 'من الصابرين'),
                C('Возвышение на высокое место', 'Raised to a high station', 'رفعه مكاناً عليّاً'),
                C('В ряду праведных', 'Among the righteous', 'من الصالحين')
            ]
        },
        nuh: {
            name: C('Нух', 'Noah', 'نوح'), honor: HONOR,
            /* 11 глав */
            chapters: [
                C('Призыв к единобожию', 'The call to monotheism', 'الدعوة إلى التوحيد'),
                C('Долгие годы проповеди', 'Long years of preaching', 'سنوات الدعوة الطويلة'),
                C('Отказ соплеменников', 'The people reject him', 'رفض قومه'),
                C('Предостережение о потопе', 'Warning of the flood', 'الإنذار بالطوفان'),
                C('Повеление строить ковчег', 'Commanded to build the ark', 'الأمر بصناعة الفلك'),
                C('Взять в ковчег по паре', 'Taking a pair of every kind', 'الحمل في الفلك من كل زوجين'),
                C('Верующие в ковчеге', 'The believers in the ark', 'المؤمنون في الفلك'),
                C('Потоп', 'The flood', 'الطوفان'),
                C('Сын Нуха', 'The son of Noah', 'ابن نوح'),
                C('Ковчег на горе', 'The ark comes to rest', 'استواء الفلك على الجبل'),
                C('Мир и благословение после потопа', 'Peace and blessing after the flood', 'السلام والبركة بعد الطوفان')
            ]
        },
        hud: {
            name: C('Худ', 'Hud', 'هود'), honor: HONOR,
            /* 8 глав: порядок исправлен — гибель Ада раньше спасения верующих */
            chapters: [
                C('Худ послан к адитам', 'Hud is sent to the people of Ad', 'إرسال هود إلى عاد'),
                C('Призыв к единобожию', 'The call to monotheism', 'الدعوة إلى التوحيد'),
                C('Отказ народа Ад', 'The people of Ad reject him', 'رفض قوم عاد'),
                C('Напоминание о милостях Аллаха', 'A reminder of Allah\'s favours', 'التذكير بنعم الله'),
                C('Довод Худа о идолах', 'Hud challenges their idols', 'حجّة هود في الأصنام'),
                C('Предостережение о наказании', 'Warning of punishment', 'الإنذار بالعذاب'),
                C('Гибель Ада', 'The destruction of Ad', 'هلاك عاد'),
                C('Спасение верующих и память о пророке', 'The believers saved, and the prophet remembered', 'نجاة المؤمنين وذكرى النبي')
            ]
        },
        salih: {
            name: C('Салих', 'Salih', 'صالح'), honor: HONOR,
            /* 9 глав: добавлена сцена требования знамения */
            chapters: [
                C('Салих послан к самудитам', 'Salih is sent to Thamud', 'إرسال صالح إلى ثمود'),
                C('Призыв к единобожию', 'The call to monotheism', 'الدعوة إلى التوحيد'),
                C('Требование знамения', 'They demand a sign', 'طلب الآية'),
                C("Что попросили у скалы", "What They Asked of the Rock", "ما طلبوه من الصخرة"),
                C('Верблюдица как знамение', 'The she-camel as a sign', 'الناقة آيةً'),
                C('Запрет трогать верблюдицу', 'The command not to harm her', 'النهي عن مسّ الناقة'),
                C('Убийство верблюдицы', 'The she-camel is killed', 'عقر الناقة'),
                C('Предостережение о наказании', 'Warning of punishment', 'الإنذار بالعذاب'),
                C('Гибель Самуда и спасение Салиха', 'Thamud perishes, Salih is saved', 'هلاك ثمود ونجاة صالح')
            ]
        },
        ibrahim: {
            name: C('Ибрахим', 'Abraham', 'إبراهيم'), honor: HONOR,
            /* 13 глав: добавлены спор о воскрешении, просьба «покажи» и гости */
            chapters: [
                C('Поиск истины', 'The search for truth', 'البحث عن الحق'),
                C('Разговор с отцом', 'Speaking to his father', 'الحوار مع الأب'),
                C('Спор с народом об идолах', 'Debating the idols', 'محاجّة قومه في الأصنام'),
                C('Спор о том, Кто оживляет', 'The debate over who gives life', 'المحاجّة في الإحياء'),
                C('Разрушение идолов', 'Breaking the idols', 'تحطيم الأصنام'),
                C('Огонь и спасение', 'The fire and deliverance', 'النار والنجاة'),
                C('«Покажи мне, как Ты оживляешь»', '"Show me how You give life"', '«أرني كيف تحيي الموتى»'),
                C('Переселение к Господу', 'Migrating to his Lord', 'الهجرة إلى الرب'),
                C('Гости Ибрахима: две вести', 'Ibrahim\'s guests: two messages', 'ضيوف إبراهيم وبشارتان'),
                C('Испытание жертвой', 'The trial of sacrifice', 'ابتلاء الذبح'),
                C('Возведение Дома Аллаха', 'Raising the House of Allah', 'رفع قواعد البيت'),
                C('Мольба о потомках и о городе', 'Prayer for his descendants and the town', 'الدعاء للذرية والبلد'),
                C('Пример для верующих', 'An example for the believers', 'أسوة للمؤمنين')
            ]
        },
        lut: {
            name: C('Лут', 'Lot', 'لوط'), honor: HONOR,
            /* 10 глав: добавлены спасение семьи и знамение-следы */
            chapters: [
                C('Лут послан к своему народу', 'Lot is sent to his people', 'إرسال لوط إلى قومه'),
                C('Призыв и обличение', 'The call and the rebuke', 'الدعوة والتقريع'),
                C('Отказ и насмешки', 'Rejection and mockery', 'التكذيب والسخرية'),
                C('Весть ангелов Ибрахиму и заступничество', 'The angels tell Ibrahim, and he pleads', 'بشارة الملائكة لإبراهيم وشفاعته'),
                C('Ангелы в доме Лута', 'The angels in the house of Lot', 'الملائكة في بيت لوط'),
                C('Жена Лута и предупреждение', 'The wife of Lut and the warning', 'امرأة لوط والتحذير'),
                C('Выход ночью', 'Leaving by night', 'الخروج ليلاً'),
                C('Гибель селения', 'The settlement is destroyed', 'هلاك القرية'),
                C('Спасение Лута и его семьи', 'Lut and his family are saved', 'نجاة لوط وأهله'),
                C('Следы и знамение', 'The traces and the sign', 'الآثار والآية')
            ]
        },
        ismail: {
            name: C('Исмаил', 'Ishmael', 'إسماعيل'), honor: HONOR,
            /* 7 глав: добавлено возведение Дома с отцом */
            chapters: [
                C('Сын, о котором просили', 'The son who was prayed for', 'الولد الذي سُئل'),
                C('Долина у Запретного Дома', 'The valley by the Sacred House', 'الوادي عند البيت الحرام'),
                C('Возведение Дома с отцом', 'Raising the House with his father', 'رفع البيت مع أبيه'),
                C('Покорность в испытании', 'Submission in the trial', 'الاستسلام في الابتلاء'),
                C('Правдивый в обещании', 'True to his promise', 'صادق الوعد'),
                C('Молитва и закят для семьи', 'Prayer and charity for his family', 'الصلاة والزكاة لأهله'),
                C('Терпение и место в ряду', 'Patience and a place in the line', 'الصبر والمقام في الصفّ')
            ]
        },
        ishaq: {
            name: C('Исхак', 'Isaac', 'إسحاق'), honor: HONOR,
            /* 7 глав: добавлены удивление Ибрахима, смех жены и место в ряду */
            chapters: [
                C('Весть при старости', 'Good news in old age', 'البشرى على الكبر'),
                C('Смех и вопрос жены', 'The wife laughs and asks', 'ضحكة الزوجة وسؤالها'),
                C('Благословение обоим', 'A blessing on both', 'البركة عليهما'),
                C('Пророчество и наставление', 'Prophethood and guidance', 'النبوة والهداية'),
                C('Место в ряду посланников', 'A place among the messengers', 'المقام في صفّ المرسلين'),
                C('Продолжение рода пророков', 'Prophethood continues in his line', 'امتداد النبوة في ذريته'),
                C('Память и избранные', 'A good name and the chosen', 'الذكرى والمصطفون')
            ]
        },
        yaqub: {
            name: C('Якуб', 'Jacob', 'يعقوب'), honor: HONOR,
            /* 20 глав */
            chapters: [
                C('Весть об Исхаке и Якубе', 'Tidings of Ishaq and Yaqub', 'البشرى بإسحاق ويعقوب'),
                C('Имя в ряду посланников', 'A name among the messengers', 'اسم في سلسلة المرسلين'),
                C('Завет Ибрахима', 'The covenant of Ibrahim', 'عهد إبراهيم'),
                C('Вожди по повелению', 'Leaders by His command', 'أئمّة بأمره'),
                C('Пророчество в потомстве', 'Prophethood in his descendants', 'النبوّة في الذرّية'),
                C('Дом в Ханаане', 'The house in Canaan', 'البيت في كنعان'),
                C('«Не рассказывай сна братьям»', '"Do not tell your dream"', '«لا تقصص رؤياك»'),
                C('«Печалит меня, что вы уведёте его»', '"It saddens me that you take him"', '«ليحزنني أن تذهبوا به»'),
                C('Первое «терпение прекрасное»', 'The first "beautiful patience"', '«صبر جميل» الأول'),
                C('Горе, которое сдерживают', 'Grief held back', 'حزن مكظوم'),
                C('Завет перед Аллахом', 'A covenant before Allah', 'موثق من الله'),
                C('Не входите через одни врата', 'Do not enter by one gate', 'لا تدخلوا من باب واحد'),
                C('«Жалуюсь только Аллаху»', '"I complain only to Allah"', '«أشكو إلى الله»'),
                C('Запах Юсуфа', 'The fragrance of Yusuf', 'ريح يوسف'),
                C('Рубашка и прозрение', 'The shirt and sight restored', 'القميص وارتداد البصر'),
                C('«Проси для нас прощения»', '"Ask forgiveness for us"', '«استغفر لنا»'),
                C('В Египет, в безопасности', 'To Egypt, in safety', 'إلى مصر آمنين'),
                C('Трон и поклон', 'The throne and the prostration', 'العرش والسجود'),
                C('«Кому будете поклоняться после меня?»', '"What will you worship after me?"', '«ما تعبدون من بعدي»'),
                C('Что оставил Якуб', 'What Yaqub left behind', 'ما تركه يعقوب')
            ]
        },
        yusuf: {
            name: C('Юсуф', 'Joseph', 'يوسف'), honor: HONOR,
            /* 41 глав */
            chapters: [
                C('Лучшее из повествований', 'The best of stories', 'أحسن القصص'),
                C('Сон', 'The dream', 'الرؤيا'),
                C('Зависть и сговор', 'Envy and the plot', 'الغيرة والكيد'),
                C('«Бросьте его на дно колодца»', '"Cast him into the well"', '«ألقوه في غيابت الجب»'),
                C('Колодец', 'The well', 'الجبّ'),
                C('Ложная кровь', 'False blood', 'الدم الكذب'),
                C('Караван и продажа', 'The caravan and the sale', 'السيّارة والبيع'),
                C('Дом Азиза', 'The house of al-Aziz', 'بيت العزيز'),
                C('Возмужение', 'Reaching maturity', 'بلوغ الأشد'),
                C('Запертые двери', 'The locked doors', 'الأبواب المغلّقة'),
                C('Знамение и разорванная рубашка', 'The proof and the torn shirt', 'البرهان والقميص المقدود'),
                C('Свидетель из её семьи', 'A witness from her family', 'شاهد من أهلها'),
                C('Женщины города и ножи', 'The women of the city and the knives', 'نسوة المدينة والسكاكين'),
                C('«Темница милее мне»', '"Prison is dearer to me"', '«السجن أحب إليّ»'),
                C('Двое юношей в темнице', 'Two young men in prison', 'فتيان في السجن'),
                C('Два сна и вера отцов', 'Two dreams and the faith of the fathers', 'الرؤيان وملّة الآباء'),
                C('Толкование и «помяни меня»', 'The interpretation and "mention me"', 'التأويل و«اذكرني»'),
                C('Сон царя', 'The dream of the king', 'رؤيا الملك'),
                C('Виночерпий вспомнил', 'The cupbearer remembers', 'ادّكار الساقي'),
                C('«Спроси о женщинах»', '"Ask about the women"', '«سل عن النسوة»'),
                C('Должность', 'The appointment', 'الولاية على الخزائن'),
                C('Братья приходят за зерном', 'The brothers come for grain', 'مجيء الإخوة للكيل'),
                C('Завет отца', 'The covenant of the father', 'موثق الأب'),
                C('Разные врата', 'Separate gates', 'الأبواب المتفرّقة'),
                C('«Я — брат твой»', '"I am your brother"', '«أنا أخوك»'),
                C('Чаша в поклаже', 'The cup in the baggage', 'السقاية في الرحل'),
                C('Обыск', 'The search', 'التفتيش'),
                C('Совещание братьев', 'The brothers confer', 'نجوى الإخوة'),
                C('«Терпение прекрасное»', '"Beautiful patience"', '«صبر جميل»'),
                C('«Жалуюсь только Аллаху»', '"I complain only to Allah"', '«أشكو إلى الله»'),
                C('«Неужели ты — Юсуф?»', '"Are you Yusuf?"', '«أإنك لأنت يوسف»'),
                C('«Нет упрёка вам сегодня»', '"No blame upon you today"', '«لا تثريب عليكم اليوم»'),
                C('Запах Юсуфа', 'The fragrance of Yusuf', 'ريح يوسف'),
                C('«Проси для нас прощения»', '"Ask forgiveness for us"', '«استغفر لنا»'),
                C('Воссоединение', 'The reunion', 'لمّ الشمل'),
                C('Мольба Юсуфа', 'The prayer of Yusuf', 'دعاء يوسف'),
                C('«Из вестей о сокровенном»', '"From the news of the unseen"', '«من أنباء الغيب»'),
                C('Знамения и неверие', 'Signs and disbelief', 'الآيات والإعراض'),
                C('Путь призыва', 'The way of the call', 'سبيل الدعوة'),
                C('Помощь после отчаяния', 'Help after despair', 'النصر بعد الاستيئاس'),
                C('«Назидание для обладающих разумом»', '"A lesson for those of understanding"', '«عبرة لأولي الألباب»')
            ]
        },
        ayyub: {
            name: C('Айюб', 'Job', 'أيوب'), honor: HONOR,
            /* 7 глав: аяты 21 и 38 сур разделены без повторов */
            chapters: [
                C('Айюб в Коране', 'Ayyub in the Quran', 'أيوب في القرآن'),
                C('Несчастье и мольба', 'Affliction and the plea', 'الضرّ والدعاء'),
                C('Терпение без ропота', 'Patience without complaint', 'الصبر بلا شكوى'),
                C('Ответ и исцеление', 'The answer and healing', 'الإجابة والشفاء'),
                C('Возвращение семьи', 'His family restored', 'ردّ أهله إليه'),
                C('Пучок стеблей и клятва', 'The bundle of stems and the oath', 'الضغث واليمين'),
                C('Урок терпения', 'The lesson of patience', 'عبرة الصبر')
            ]
        },
        shuayb: {
            name: C('Шуайб', 'Shuayb', 'شعيب'), honor: HONOR,
            /* 10 глав: добавлены четыре сцены из сур 7, 11 и 26 */
            chapters: [
                C('Шуайб послан в Мадьян', 'Shuayb is sent to Madyan', 'إرسال شعيب إلى مدين'),
                C('Призыв к единобожию', 'The call to monotheism', 'الدعوة إلى التوحيد'),
                C('Честность в мере и весе', 'Honesty in measure and weight', 'العدل في المكيال والميزان'),
                C('Не сидите на каждой дороге', 'Do not sit on every road', 'لا تقعدوا بكل صراط'),
                C('«Разве твоя молитва велит тебе?»', '"Does your prayer command you?"', '«أصلاتك تأمرك»'),
                C('«Если бы не твой род…»', '"Were it not for your clan…"', '«لولا رهطك»'),
                C('Угрозы изгнания', 'Threats of expulsion', 'التهديد بالإخراج'),
                C('«Обрушь на нас кусок неба»', '"Drop a piece of the sky on us"', '«فأسقط علينا كسفاً»'),
                C('Гибель и «как же мне печалиться»', 'Destruction and "how shall I grieve"', 'الهلاك و«فكيف آسى»'),
                C('Спасение верующих и след', 'The believers saved, and the trace', 'نجاة المؤمنين والأثر')
            ]
        },
        musa: {
            name: C('Муса', 'Moses', 'موسى'), honor: HONOR,
            /* 34 глав */
            chapters: [
                C('Приказ убивать младенцев', 'The order to kill the infants', 'أمر قتل الأبناء'),
                C('Рождение и река', 'Birth and the river', 'المولد والنهر'),
                C('Дом Фараона', 'The house of Pharaoh', 'بيت فرعون'),
                C('Убийство египтянина', 'The Egyptian slain', 'قتل القبطي'),
                C('Бегство из Египта', 'Flight from Egypt', 'الخروج من مصر'),
                C('У колодца Мадьяна', 'At the well of Madyan', 'على ماء مدين'),
                C('Восемь или десять лет', 'Eight or ten years', 'ثماني حجج أو عشر'),
                C('Огонь в долине Тува', 'The fire in the valley of Tuwa', 'النار في الوادي المقدّس طوى'),
                C('Посох и белая рука', 'The staff and the white hand', 'العصا واليد البيضاء'),
                C('Мольба о брате Харуне', 'The prayer for Harun', 'الدعاء لهارون'),
                C('«Иди к Фараону»', '"Go to Pharaoh"', '«اذهب إلى فرعون»'),
                C('«Кто же Господь ваш?»', '"Who then is your Lord?"', '«فمن ربكما»'),
                C('Чародеи и победа истины', 'The magicians and the triumph of truth', 'السحرة وانتصار الحق'),
                C('Отказ, объявленный заранее', 'A refusal declared in advance', 'رفضٌ معلنٌ سلفاً'),
                C('Засуха и неурожай', 'Drought and failed harvest', 'السنون ونقص الثمرات'),
                C('Кровь, лягушки, мошки, саранча', 'Blood, frogs, lice and locusts', 'الدم والضفادع والقمل والجراد'),
                C('«Помолись за нас»', '"Pray for us"', '«ادع لنا ربك»'),
                C('Повеление выходить ночью', 'The command to leave by night', 'الأمر بالخروج ليلاً'),
                C('Исход и расступление моря', 'The exodus and the parting of the sea', 'الخروج وانفلاق البحر'),
                C('Фараон в волнах', 'Pharaoh in the waves', 'فرعون في اليمّ'),
                C('Сорок ночей и скрижали', 'Forty nights and the Tablets', 'الأربعون ليلة والألواح'),
                C('Просьба увидеть Господа', 'Asking to see the Lord', 'طلب الرؤية'),
                C('Искушение: ас-Самири и телец', 'The trial: as-Samiri and the calf', 'الفتنة: السامري والعجل'),
                C('Харун предостерегает', 'Harun warns them', 'تحذير هارون'),
                C('Возвращение в гневе', 'The return in anger', 'الرجوع غضبان'),
                C('Ас-Самири и участь тельца', 'As-Samiri and the end of the calf', 'السامري ومآل العجل'),
                C('Покаяние, скрижали и милость', 'Repentance, Tablets and mercy', 'التوبة والألواح والرحمة'),
                C('«Войдите в землю священную»', '"Enter the holy land"', '«ادخلوا الأرض المقدّسة»'),
                C('«Иди ты и Господь твой»', '"Go, you and your Lord"', '«اذهب أنت وربك»'),
                C('К слиянию двух морей', 'To the junction of the two seas', 'إلى مجمع البحرين'),
                C('Раб, которому дано знание', 'The servant given knowledge', 'العبد الذي أُوتي علماً'),
                C('Корабль, юноша, стена', 'The ship, the youth, the wall', 'السفينة والغلام والجدار'),
                C('Толкование трёх поступков', 'The meaning of the three deeds', 'تأويل الأفعال الثلاثة'),
                C('Что оставила история Мусы', 'What the story of Musa leaves behind', 'ما تركته قصّة موسى')
            ]
        },
        harun: {
            name: C('Харун', 'Aaron', 'هارون'), honor: HONOR,
            /* 6 глав */
            chapters: [
                C('Брат Мусы', 'The brother of Musa', 'أخو موسى'),
                C('Помощник в послании', 'A helper in the mission', 'الوزير في الرسالة'),
                C('Перед Фараоном', 'Before Pharaoh', 'أمام فرعون'),
                C('Замещение у горы', 'Left in charge at the mountain', 'الخلافة عند الجبل'),
                C('Золотой телец и упрёк', 'The calf and the rebuke', 'العجل والعتاب'),
                C('Мир Мусе и Харуну', 'Peace be upon Musa and Harun', 'سلام على موسى وهارون')
            ]
        },
        yunus: {
            name: C('Юнус', 'Jonah', 'يونس'), honor: HONOR,
            /* 8 глав */
            chapters: [
                C('Послание к своему народу', 'Sent to his people', 'الإرسال إلى قومه'),
                C('Уход от народа', 'Leaving his people', 'الذهاب عن قومه'),
                C('Корабль и жребий', 'The ship and the lots', 'السفينة والقرعة'),
                C('Море и чрево рыбы', 'The sea and the belly of the fish', 'البحر وبطن الحوت'),
                C('Мольба во мраке', 'Prayer in the darkness', 'النداء في الظلمات'),
                C('Ответ и спасение', 'The answer and deliverance', 'الإجابة والنجاة'),
                C('Больной на берегу и растение', 'Cast ashore, and the plant', 'النبذ بالعراء والشجرة'),
                C('Возвращение к народу', 'Return to his people', 'العودة إلى قومه')
            ]
        },
        davud: {
            name: C('Давуд', 'David', 'داود'), honor: HONOR,
            /* 8 глав */
            chapters: [
                C('Пророчество и Писание', 'Prophethood and Scripture', 'النبوة والكتاب'),
                C('Победа над Джалутом', 'Victory over Goliath', 'الانتصار على جالوت'),
                C('Царство и мудрость', 'Kingdom and wisdom', 'الملك والحكمة'),
                C('Горы и птицы славят Аллаха', 'Mountains and birds glorify Allah', 'تسبيح الجبال والطير'),
                C('Умение ковать кольчуги', 'Taught to make coats of mail', 'تعليم صناعة الدروع'),
                C('Мудрость в суде', 'Wisdom in judgement', 'الحكمة في القضاء'),
                C('Испытание и покаяние', 'The trial and repentance', 'الابتلاء والتوبة'),
                C('Наследник — Сулейман', 'Sulayman inherits him', 'وراثة سليمان له')
            ]
        },
        sulayman: {
            name: C('Сулейман', 'Solomon', 'سليمان'), honor: HONOR,
            /* 10 глав */
            chapters: [
                C('Наследие Давуда', 'The legacy of Dawud', 'وراثة داود'),
                C('Мудрость в суждении', 'Wisdom in judgement', 'الحكمة في الفهم'),
                C('Ветер и джинны', 'The wind and the jinn', 'الريح والجن'),
                C('Язык птиц', 'The language of birds', 'منطق الطير'),
                C('Удод приносит весть', 'The hoopoe brings news', 'الهدهد يأتي بالخبر'),
                C('Войско из людей, джиннов и птиц', 'An army of people, jinn and birds', 'جند من الإنس والجن والطير'),
                C('Царица Сабы', 'The Queen of Saba', 'ملكة سبأ'),
                C('Трон и дары', 'The throne and the gifts', 'العرش والهدايا'),
                C('Мольба о царстве', 'Prayer for a kingdom', 'الدعاء بالملك'),
                C('Кончина пророка', 'The death of the prophet', 'وفاة النبي')
            ]
        },
        ilyas: {
            name: C('Ильяс', 'Elijah', 'إلياس'), honor: HONOR,
            /* 5 глав */
            chapters: [
                C('Послание к народу', 'Sent to his people', 'الإرسال إلى قومه'),
                C('Призыв к Господу отцов', 'Calling to the Lord of their fathers', 'الدعوة إلى رب الآباء'),
                C('Отказ и обвинение во лжи', 'Rejection and denial', 'التكذيب والرفض'),
                C('Награда добродеющим', 'The reward of the doers of good', 'جزاء المحسنين'),
                C('Мир Ильясу', 'Peace be upon Ilyas', 'سلام على إلياس')
            ]
        },
        alyasa: {
            name: C('Аль-Яса', 'Elisha', 'اليسع'), honor: HONOR,
            /* 5 глав */
            chapters: [
                C('Имя в Коране', 'His name in the Quran', 'ذكره في القرآن'),
                C('Превознесение над мирами', 'Exalted above all peoples', 'التفضيل على العالمين'),
                C('В числе избранных', 'Among the chosen', 'من الأخيار'),
                C('Рядом с другими пророками', 'In the company of the prophets', 'في صحبة الأنبياء'),
                C('Что сохранено о нём', 'What has been preserved about him', 'ما حُفظ عنه')
            ]
        },
        zakariya: {
            name: C('Закария', 'Zechariah', 'زكريا'), honor: HONOR,
            /* 7 глав */
            chapters: [
                C('Мольба о потомке', 'Prayer for a child', 'الدعاء بالذرية'),
                C('Попечение о Марьям', 'Caring for Maryam', 'كفالة مريم'),
                C('Радостная весть о сыне', 'Good news of a son', 'البشارة بالولد'),
                C('Знамение молчания', 'The sign of silence', 'آية الصمت'),
                C('Ответ на мольбу', 'The prayer is answered', 'إجابة الدعاء'),
                C("Кончина Закарии", "The Passing of Zakariya", "وفاة زكريا"),
                C('Праведность Закарии', 'The righteousness of Zakariya', 'صلاح زكريا')
            ]
        },
        yahya: {
            name: C('Яхья', 'John', 'يحيى'), honor: HONOR,
            /* 7 глав */
            chapters: [
                C('Весть о рождении', 'Good news of his birth', 'البشارة بمولده'),
                C('Имя, данное Аллахом', 'A name given by Allah', 'اسمٌ من عند الله'),
                C('Писание и мудрость в детстве', 'Scripture and wisdom in childhood', 'الكتاب والحكم صبيّاً'),
                C('Милость и чистота', 'Mercy and purity', 'الرحمة والزكاة'),
                C('Почтение к родителям', 'Kindness to his parents', 'البرّ بالوالدين'),
                C("Мученическая кончина", "A Martyr's Death", "الاستشهاد"),
                C('Мир в день рождения и воскрешения', 'Peace on the day of birth and resurrection', 'السلام يوم الولادة والبعث')
            ]
        },
        dhulkifl: {
            name: C('Зуль-Кифль', 'Dhul-Kifl', 'ذو الكفل'), honor: HONOR,
            /* 5 глав */
            chapters: [
                C('Упоминание в Коране', 'Mentioned in the Quran', 'ذكره في القرآن'),
                C('В числе терпеливых', 'Among the patient', 'من الصابرين'),
                C('Введён в милость Аллаха', 'Admitted into Allah\'s mercy', 'إدخاله في رحمة الله'),
                C('Из числа праведных', 'Among the righteous', 'من الصالحين'),
                C('Избранный среди пророков', 'Chosen among the prophets', 'من الأخيار من الأنبياء')
            ]
        },
        isa: {
            name: C('Иса', 'Jesus', 'عيسى'), honor: HONOR,
            /* 12 глав */
            chapters: [
                C('Радостная весть Марьям', 'Good news to Maryam', 'البشارة لمريم'),
                C("Марьям в михрабе", "Maryam in the Mihrab", "مريم في المحراب"),
                C('Рождение без отца', 'Born without a father', 'المولد بلا أب'),
                C('Речь в колыбели', 'Speaking in the cradle', 'الكلام في المهد'),
                C('Писание и мудрость', 'Scripture and wisdom', 'الكتاب والحكمة'),
                C('Знамения по воле Аллаха', 'Signs by Allah\'s leave', 'الآيات بإذن الله'),
                C('Призыв к единобожию', 'The call to monotheism', 'الدعوة إلى التوحيد'),
                C('Ученики и трапеза', 'The disciples and the table spread', 'الحواريون والمائدة'),
                C('Защита матери от навета', 'Defending his mother from slander', 'تبرئة أمه من الافتراء'),
                C('Вознесение к Аллаху', 'Raised up to Allah', 'رفعه إلى الله'),
                C('Весть о пророке после него', 'Good news of the prophet to come', 'البشارة بالنبي من بعده'),
                C('Ответ перед Аллахом', 'His answer before Allah', 'جوابه بين يدي الله')
            ]
        }
    };

    window.PROPHET_MAPS = {
        order: ORDER,
        maps: MAPS
    };
})(window);
