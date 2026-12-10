/* ==========================================================================
   Naki learning unit - text tables
   Loaded before main.js. Holds data only: the list of languages and the texts
   of each language, by key. main.js reads a text with t('key').

   Where the Hebrew texts are written
   - Texts that are part of the page (titles, paragraphs, buttons, image
     descriptions) are written once, in index.html. Each one is marked there
     with data-i18n="key". main.js copies them into the Hebrew table when the
     page loads, so they are not repeated in this file.
   - Texts that the script writes while the learner works (feedback, picture
     captions, error messages) are written below.

   The Russian table holds every key: the ones from index.html and the ones below.
   A "{name}" place inside a text is filled by the script.
   ========================================================================== */

'use strict';

// The language of the texts in index.html. A key that is missing in another language falls back to it.
const DEFAULT_LANGUAGE = 'he';

// Every language of the unit: its name as shown on the language switch (always in the language itself),
// its reading direction, the Bootstrap build that fits that direction, and its locale for the page metadata.
// The order here is the order of the buttons on the switch.
const LANGUAGES = {
  he: { name: 'עברית', direction: 'rtl', bootstrapCss: 'css/bootstrap.rtl.min.css', locale: 'he_IL' },
  ru: { name: 'Русский', direction: 'ltr', bootstrapCss: 'css/bootstrap.min.css', locale: 'ru_RU' }
};

const TRANSLATIONS = {
  he: {
    // Greeting by first name, and the navigation label of the section that is on screen
    'greeting.withName': 'שלום {name}!',
    'nav.currentStep': 'כאן עכשיו',

    // Feedback box: the name of each result, and the line about the remaining risk
    'tone.correct': 'נכון',
    'tone.partial': 'נכון חלקית',
    'tone.wrong': 'לא נכון',
    'tone.missing': 'חסרה תשובה',
    'feedback.risk': 'הסיכון שנשאר: {risk}',

    // Practice question of hazard 1 (the door): feedback and remaining risk for each option
    'practice.door.feedback.a': 'היוצאים מהחדר רואים את הסימון לפני הצעד הראשון, ויש להם לאן ללכת.',
    'practice.door.risk.a': 'נמוך. הסימון נשאר עד שהרצפה יבשה.',
    'practice.door.feedback.b': 'השלט הזה מגן רק על מי שמגיעים לאורך המסדרון.',
    'practice.door.risk.b': 'גבוה. היוצאים מהדלת לא רואים אותו ודורכים על הרצפה הרטובה.',
    'practice.door.feedback.c': 'זה עוזר רק כל עוד עומדים שם. כשחוזרים לנקות, הדלת שוב לא מסומנת.',
    'practice.door.risk.c': 'בינוני. צריך סימון שנשאר במקום גם כשלא עומדים לידו.',

    // Practice question of hazard 2 (the cart and the cable)
    'practice.cart.feedback.a': 'המעבר נפתח, אבל הכבל עדיין חוצה אותו.',
    'practice.cart.risk.a': 'בינוני. אפשר למעוד על הכבל.',
    'practice.cart.feedback.b': 'המעבר החלופי פנוי ואין על מה למעוד.',
    'practice.cart.risk.b': 'נמוך. ממשיכים לוודא שהכבל לא חוזר לחצות את המעבר.',
    'practice.cart.feedback.c': 'מי שעוקפים את העגלה נדחקים אל הרצפה הרטובה או נתקלים בכבל.',
    'practice.cart.risk.c': 'גבוה. גם החלקה וגם מעידה.',

    // Practice question of the "after" section
    'practice.after.feedback.a': 'הרצפה עדיין מחליקה, ועכשיו שום דבר לא מזהיר מפניה.',
    'practice.after.risk.a': 'גבוה.',
    'practice.after.feedback.b': 'השוליים והפינות עדיין לחים, ושם דורכים היוצאים מהחדרים.',
    'practice.after.risk.b': 'בינוני.',
    'practice.after.feedback.c': 'הסימון ממשיך להגן עד שהשטח בטוח.',
    'practice.after.risk.c': 'נמוך.',

    // Corridor stage: the status of a hazard in the list, and the caption under each picture.
    // The overview has one caption for each number of solved hazards (0, 1, 2).
    'hazard.status.open': 'עוד לא טופל',
    'hazard.status.solved': 'טופל',
    'stage.caption.overview.0': 'המסדרון באמצע ניקיון. שני מקומות בו מסכנים את העוברים במקום.',
    'stage.caption.overview.1': 'מפגע אחד טופל. נשאר עוד מקום אחד שמסכן את העוברים במקום.',
    'stage.caption.overview.2': 'שני המפגעים טופלו. המעבר פנוי, והדלת מסומנת.',
    'stage.caption.pov-corridor': 'מי שהולכים במסדרון רואים את השלט מרחוק, ויכולים לעצור או לעקוף.',
    'stage.caption.pov-door': 'מי שיוצאים מחדר הישיבות לא רואים שום שלט. הצעד הראשון נוחת על הרצפה הרטובה.',
    'stage.caption.door-solved': 'אחרי הטיפול: שלט ומחסום ממש מול הדלת. רואים אותם לפני הצעד הראשון.',
    'stage.caption.cart-blocked': 'מי שמגיעים לכאן נתקלים בעגלה ובכבל. כדי לעבור נדחקים אל הרצפה הרטובה.',
    'stage.caption.cart-solved': 'אחרי הטיפול: העגלה והכבל צמודים לקיר, והמעבר פנוי.',

    // Assessment form: error messages of the two text fields
    'form.fullName.empty': 'יש לכתוב שם מלא.',
    'form.fullName.invalid': 'שם מלא כולל אותיות בלבד, לפחות 2.',
    'form.employeeId.empty': 'יש לכתוב מספר אישי.',
    'form.employeeId.invalid': 'מספר אישי כולל ספרות בלבד, עד 9 ספרות.',

    // Assessment form: a question with no answer (by input type), and its name in the list of missing items
    'quiz.missing.radio': 'יש לבחור תשובה אחת.',
    'quiz.missing.checkbox': 'יש לסמן לפחות תשובה אחת.',
    'quiz.problemLabel': 'שאלה {number}',

    // Assessment form: feedback of the single-choice questions, one text for each option
    'quiz.q1.feedback.a': 'השלט מזהיר מפני המפגע, הוא לא המפגע. הסיכון שנשאר: השלולית והכבל עדיין במקום.',
    'quiz.q1.feedback.b': 'שניהם על המסלול של הנכנסים: על הכבל מועדים, ועל השלולית מחליקים.',
    'quiz.q1.feedback.c': 'האנשים הם מי שעלולים להיפגע. המפגע הוא מה שנמצא על הרצפה: השלולית והכבל.',
    'quiz.q2.feedback.a': 'הסיכון שנשאר: גבוה. הרצפה עדיין רטובה, ועכשיו שום דבר לא מזהיר מפניה.',
    'quiz.q2.feedback.b': 'הסיכון שנשאר: גבוה. ברגע שעוזבים, אין מי שיזהיר את הבאים אחר כך.',
    'quiz.q2.feedback.c': 'הסיכון שנשאר: נמוך. המפגעים טופלו, והשלט מגן עד שהרצפה מתייבשת.',

    // Assessment form: feedback of the multi-choice question, one text for each result.
    // "partialMissing" is a partial answer with no wrong box ticked: a correct box is missing.
    'quiz.q3.feedback.correct': 'רצפה יבשה ומעבר פנוי: השטח בטוח, ואפשר להוריד את הסימון.',
    'quiz.q3.feedback.partial': 'חלק מהבחירה נכון. שעה או מסדרון ריק לא אומרים שהרצפה בטוחה. בודקים שני דברים: שהרצפה יבשה ושהמעבר פנוי.',
    'quiz.q3.feedback.partialMissing': 'נכון, אבל חסר עוד דבר אחד. בודקים שני דברים: שהרצפה יבשה ושהמעבר פנוי.',
    'quiz.q3.feedback.wrong': 'הסיכון שנשאר: גבוה. הרצפה עלולה להיות רטובה גם כשהמשמרת נגמרה וגם כשאין תנועה במקום.'
  },

  // Russian: a pilot translation. The polite plural form ("вы") is used, so the texts do not depend on gender.
  ru: {
    // ----- page head -----
    'meta.title': 'Наки - Убираем и бережём тех, кто проходит рядом',
    'meta.description': 'Учебный модуль на 10 минут для команды уборки «Наки»: как замечать, где проходящие через зону уборки могут поскользнуться или споткнуться, и как снизить риск до работы, во время и после неё.',
    'meta.keywords': 'Наки, инструктаж по безопасности, уборка офисов, мокрый пол, профилактика падений, предупреждающий знак',
    'meta.author': 'Группа 31, HIT',
    'meta.siteName': 'Наки - уборка офисов',
    'meta.shareDescription': 'Учебный модуль на 10 минут: учимся замечать, что опасно для проходящих через зону уборки, и выбирать, как снизить риск.',

    // ----- header and main navigation -----
    'skipLink': 'Перейти к содержанию',
    'nav.mainLabel': 'Основная навигация',
    'nav.menuLabel': 'Меню',
    'nav.duration': 'Около 10 минут',
    'nav.currentStep': 'Вы здесь',
    'language.switchLabel': 'Выбор языка',
    'brand.name': 'Наки',
    'brand.homeLabel': 'Наки, уборка офисов. В начало страницы',
    'brand.tagline1': 'Уборка',
    'brand.tagline2': 'офисов',
    'step.before': 'До',
    'step.during': 'Во время',
    'step.after': 'После',
    'step.check': 'Проверка',

    // ----- notices about results that are not saved -----
    'notice.standalone.title': 'Внимание: нет связи с учебной системой',
    'notice.standalone.text': 'Учиться и тренироваться можно как обычно, но модуль открыт вне учебной системы, поэтому ответы и оценка не сохранятся.',
    'notice.review.title': 'Осторожно, режим просмотра!',
    'notice.review.text': 'Ответы и оценка не сохранятся. Чтобы начать новую попытку, откройте модуль заново со страницы курса.',

    // ----- intro -----
    'greeting.general': 'Здравствуйте, рады вас видеть!',
    'greeting.withName': 'Здравствуйте, {name}!',
    'hero.chip': 'Учебный модуль для тех, кто начинает работу',
    'hero.title': 'Убираем и бережём тех, кто проходит рядом',
    'hero.lead': 'Во время уборки люди продолжают ходить. Здесь учимся замечать, что для них опасно, и выбирать, как снизить риск.',
    'hero.start': 'Начать',
    'hero.note': '3 этапа и проверка в конце',
    'hero.goalsTitle': 'В конце модуля мы будем уметь',
    'hero.goal1': 'замечать опасность для проходящих',
    'hero.goal2': 'выбирать способ уменьшить риск',
    'hero.photoAlt': 'Мытьё коридора в офисе. На переднем плане жёлтый предупреждающий знак на мокром полу, два человека проходят по сухой стороне.',
    'hero.caseLabel': 'Наш случай',
    'hero.caseTitle': 'Уборка коридора в офисе клиента',

    // ----- route cards -----
    'route.label': 'Маршрут модуля',
    'route.during.text': 'Обозначаем, ограждаем, оставляем проход',
    'route.after.text': 'Проверяем, что зона безопасна',
    'route.check.text': 'Ещё один случай и три вопроса',

    // ----- section 1: before -----
    'before.chip': '01 · До',
    'before.title': 'Согласуем и готовимся',
    'before.lead': 'Безопасная уборка начинается до того, как швабра коснётся пола. Четыре шага ещё до начала мытья.',
    'before.photoAlt': 'Согласование с ответственными в офисе до начала работы. Рядом тележка для уборки, два предупреждающих знака и ограждение, готовые к установке.',
    'before.card1.title': 'Согласуем с ответственными на месте',
    'before.card1.text': 'Спрашиваем, когда в коридоре много людей и когда заканчиваются совещания, и выбираем более спокойное время.',
    'before.card2.title': 'Планируем обходной путь',
    'before.card2.text': 'Заранее решаем, где люди будут проходить во время уборки, и проверяем, что этот путь свободен.',
    'before.card3.title': 'Проверяем, откуда приходят люди',
    'before.card3.text': 'Не только с концов коридора. Ещё из каждой комнаты, дверь которой выходит в зону уборки. Перед каждой такой дверью ставим знак.',
    'before.card4.title': 'Готовим знаки и ограждения',
    'before.card4.text': 'Знаки и барьеры для каждого входа в зону, ещё до начала мытья.',
    'method.eyebrow': 'Метод работы',
    'method.title': 'Моем по половинам',
    'method.text': 'Половина ширины за раз. Так для проходящих всегда остаётся сухая полоса, даже в разгар работы.',
    'method.diagramLabel': 'Схема: сначала моем одну половину коридора, вторая остаётся сухой полосой, затем меняем',
    'method.dryLane': 'Сухая полоса',
    'method.swap': 'Когда первая половина высохла, меняем',
    'label.wetFloor': 'Мокрый пол',

    // ----- section 2: during (the corridor stage) -----
    'during.chip': '02 · Во время',
    'during.title': 'Кто ещё здесь проходит?',
    'during.progressBefore': 'Устранено опасностей: ',
    'during.progressAfter': ' из 2',
    'during.lead': 'Выбираем опасность, смотрим на неё глазами проходящих и решаем, что делать.',
    'stage.tabsLabel': 'Выбор вида',
    'stage.tab.overview': 'Весь коридор',
    'stage.alt.overview': 'Коридор, вид сверху. Человек выходит из переговорной прямо на мокрый участок пола, а единственный знак стоит в дальнем конце участка. Дальше по коридору тележка для уборки, поломоечная машина и кабель поперёк прохода.',
    'stage.alt.pov-corridor': 'Коридор глазами тех, кто идёт по нему: жёлтый предупреждающий знак хорошо виден перед мокрым полом.',
    'stage.alt.pov-door': 'Коридор глазами тех, кто выходит из переговорной: мокрый пол сразу за порогом, и ни одного знака не видно.',
    'stage.alt.door-solved': 'После исправления, вид от двери переговорной: знак и ограждение стоят прямо напротив двери, перед мокрым полом.',
    'stage.alt.cart-blocked': 'Коридор глазами тех, кто подходит к оборудованию: тележка стоит посреди коридора, оранжевый кабель тянется через всю ширину пола, рядом мокрый пол.',
    'stage.alt.cart-solved': 'После исправления: тележка и машина стоят у стены, кабель проложен вдоль стены, почти вся ширина коридора свободна и суха.',
    'stage.caption.overview.0': 'Коридор в разгар уборки. Два места в нём опасны для проходящих.',
    'stage.caption.overview.1': 'Одна опасность устранена. Осталось ещё одно место, опасное для проходящих.',
    'stage.caption.overview.2': 'Обе опасности устранены. Проход свободен, дверь обозначена.',
    'stage.caption.pov-corridor': 'Те, кто идёт по коридору, видят знак издалека и могут остановиться или обойти.',
    'stage.caption.pov-door': 'Те, кто выходит из переговорной, не видят ни одного знака. Первый шаг приходится на мокрый пол.',
    'stage.caption.door-solved': 'После исправления: знак и ограждение прямо напротив двери. Их видно до первого шага.',
    'stage.caption.cart-blocked': 'Те, кто подходит сюда, упираются в тележку и кабель. Чтобы пройти, приходится ступать на мокрый пол.',
    'stage.caption.cart-solved': 'После исправления: тележка и кабель у стены, проход свободен.',
    'hazard.door.short': 'Опасность 1',
    'hazard.door.tabDetail': ': мокрый пол у двери',
    'hazard.door.title': 'Мокрый пол у двери переговорной',
    'hazard.door.hotspotLabel': 'Опасность 1: мокрый пол у двери переговорной',
    'hazard.cart.short': 'Опасность 2',
    'hazard.cart.tabDetail': ': тележка и кабель в проходе',
    'hazard.cart.title': 'Тележка и кабель перекрывают проход',
    'hazard.cart.hotspotLabel': 'Опасность 2: тележка и кабель перекрывают проход',
    'hazard.doneLabel': '(устранено)',
    'hazard.status.open': 'Ещё не устранено',
    'hazard.status.solved': 'Устранено',
    'view.label': 'Смотрим как:',
    // The prefix ends with a non-breaking space, so it is not cut off before the next word
    'view.prefix': 'те, кто ',
    'view.corridor': 'идёт по коридору',
    'view.door': 'выходит из переговорной',
    'task.eyebrow': 'Задание',
    'task.title': 'Выбор опасности',
    'task.text': 'Нажмите на жёлтый кружок на картинке или выберите из списка.',
    'legend.label': 'Обозначения на картинке',
    'legend.sign': 'Предупреждающий знак',
    'legend.cable': 'Кабель',
    'next.afterSection': 'Дальше к этапу «После»',

    // ----- practice questions: hazard 1 (the door) -----
    'practice.door.eyebrow': 'Опасность 1 из 2',
    'practice.door.question': 'Совещание вот-вот закончится. Что делаем?',
    'practice.door.option.a': 'Ставим знак и ограждение прямо напротив двери и оставляем выходящим сухую полосу',
    'practice.door.option.b': 'Обходимся знаком, который уже стоит в конце коридора',
    'practice.door.option.c': 'Стоим у двери и предупреждаем выходящих голосом',
    'practice.door.next': 'К опасности 2',
    'practice.door.feedback.a': 'Выходящие из комнаты видят знак до первого шага, и им есть куда пройти.',
    'practice.door.risk.a': 'низкий. Знак остаётся, пока пол не высохнет.',
    'practice.door.feedback.b': 'Этот знак защищает только тех, кто идёт вдоль коридора.',
    'practice.door.risk.b': 'высокий. Выходящие из двери его не видят и наступают на мокрый пол.',
    'practice.door.feedback.c': 'Это помогает, только пока кто-то стоит рядом. Когда возвращаемся к уборке, дверь снова не обозначена.',
    'practice.door.risk.c': 'средний. Нужен знак, который остаётся на месте и без присмотра.',

    // ----- practice questions: hazard 2 (the cart and the cable) -----
    'practice.cart.eyebrow': 'Опасность 2 из 2',
    'practice.cart.question': 'По этой стороне люди должны проходить во время уборки. Что делаем?',
    'practice.cart.option.a': 'Отодвигаем в сторону только тележку',
    'practice.cart.option.b': 'Ставим тележку к стене, прокладываем кабель вдоль стены и оставляем свободный проход',
    'practice.cart.option.c': 'Оставляем как есть. Можно обойти',
    'practice.cart.next': 'К опасности 1',
    'practice.cart.feedback.a': 'Проход открылся, но кабель всё ещё пересекает его.',
    'practice.cart.risk.a': 'средний. О кабель можно споткнуться.',
    'practice.cart.feedback.b': 'Обходной путь свободен, споткнуться не обо что.',
    'practice.cart.risk.b': 'низкий. Продолжаем следить, чтобы кабель снова не лёг поперёк прохода.',
    'practice.cart.feedback.c': 'Те, кто обходит тележку, оказываются на мокром полу или натыкаются на кабель.',
    'practice.cart.risk.c': 'высокий. Можно и поскользнуться, и споткнуться.',

    // ----- section 3: after -----
    'after.chip': '03 · После',
    'after.title': 'Знак убираем последним',
    'after.lead': 'Прежде чем вернуть зону в обычное пользование, проверяем, что она безопасна и в ней не осталось препятствий.',
    'after.step1.title': 'Проверяем, что пол сухой',
    'after.step1.text': 'На всём участке. И в углах, и напротив дверей.',
    'after.step2.title': 'Убираем оборудование и кабели',
    'after.step2.text': 'Тележка, машина и кабель покидают проход до того, как снимаем знаки.',
    'after.step3.title': 'Снимаем знаки и ограждения',
    'after.step3.text': 'Только теперь. Знак покидает коридор последним.',
    'after.photoAlt': 'Проверка рукой, что пол сухой. Предупреждающий знак всё ещё на месте, тележка стоит у стены.',
    'practice.after.eyebrow': 'Что делаем?',
    'practice.after.title': 'Мытьё закончено. Пол ещё влажный.',
    'practice.after.text': 'Впереди ещё один этаж, и время поджимает.',
    'practice.after.option.a': 'Снимаем знаки и переходим на следующий этаж',
    'practice.after.option.b': 'Вытираем только середину коридора и снимаем знаки',
    'practice.after.option.c': 'Оставляем знаки, убираем оборудование и возвращаемся проверить, когда пол высохнет',
    'practice.after.feedback.a': 'Пол всё ещё скользкий, и теперь об этом ничто не предупреждает.',
    'practice.after.risk.a': 'высокий.',
    'practice.after.feedback.b': 'Края и углы ещё влажные, а именно туда наступают выходящие из комнат.',
    'practice.after.risk.b': 'средний.',
    'practice.after.feedback.c': 'Знак продолжает защищать, пока зона не станет безопасной.',
    'practice.after.risk.c': 'низкий.',

    // ----- section 4: the assessment form -----
    'check.chip': '04 · Проверка',
    'check.title': 'Ещё один случай: кофейный уголок',
    'case.imageAlt': 'Кофейный уголок, вид сверху. У раковины небольшая лужа, оранжевый кабель натянут поперёк входа. Два человека с чашками подходят ко входу.',
    'case.label': 'Ситуация',
    'case.text': 'Пол в кофейном уголке вымыт. У раковины осталась небольшая лужа, а кабель пылесоса натянут поперёк входа. Через несколько минут в офисе начнётся перерыв.',
    'form.fullName.label': 'Имя и фамилия',
    'form.fullName.hint': '(обязательно, только буквы, до 100 знаков)',
    'form.fullName.countAfter': ' из 100',
    'form.fullName.empty': 'Напишите имя и фамилию.',
    'form.fullName.invalid': 'В имени только буквы, не меньше 2.',
    'form.employeeId.label': 'Личный номер',
    'form.employeeId.hint': '(обязательно, только цифры, до 9 цифр)',
    'form.employeeId.countAfter': ' из 9',
    'form.employeeId.empty': 'Напишите личный номер.',
    'form.employeeId.invalid': 'В личном номере только цифры, до 9 цифр.',
    'form.locked': '(закрыто)',
    'quiz.hint.single': 'Выберите один ответ.',
    'quiz.hint.multi': 'Отметьте все правильные ответы.',
    'quiz.missing.radio': 'Выберите один ответ.',
    'quiz.missing.checkbox': 'Отметьте хотя бы один ответ.',
    'quiz.problemLabel': 'Вопрос {number}',
    'quiz.q1.title': '1. Что опасно для проходящих?',
    'quiz.q1.option.a': 'Жёлтый знак, который стоит внутри',
    'quiz.q1.option.b': 'Лужа у раковины и кабель, натянутый у входа',
    'quiz.q1.option.c': 'Люди, которые идут на перерыв',
    'quiz.q1.feedback.a': 'Знак предупреждает об опасности, сам он не опасность. Оставшийся риск: лужа и кабель всё ещё на месте.',
    'quiz.q1.feedback.b': 'И то и другое на пути входящих: о кабель спотыкаются, на луже поскальзываются.',
    'quiz.q1.feedback.c': 'Люди могут пострадать, но опасность не в них. Опасность на полу: лужа и кабель.',
    'quiz.q2.title': '2. Что делаем до прихода людей?',
    'quiz.q2.option.a': 'Убираем знак, ведь уборка закончена',
    'quiz.q2.option.b': 'Просим всех быть осторожнее и идём в следующую комнату',
    'quiz.q2.option.c': 'Вытираем лужу, убираем кабель от входа и оставляем знак, пока пол не высохнет',
    'quiz.q2.feedback.a': 'Оставшийся риск: высокий. Пол ещё мокрый, и теперь об этом ничто не предупреждает.',
    'quiz.q2.feedback.b': 'Оставшийся риск: высокий. Как только мы уходим, следующих уже некому предупредить.',
    'quiz.q2.feedback.c': 'Оставшийся риск: низкий. Опасности устранены, а знак защищает, пока пол не высохнет.',
    'quiz.q3.title': '3. Что проверяем перед тем, как снять знаки и ограждения?',
    'quiz.q3.option.a': 'Пол сухой, в том числе в углах и у входа',
    'quiz.q3.option.b': 'Наступило время окончания смены',
    'quiz.q3.option.c': 'В проходе нет оборудования и кабелей',
    'quiz.q3.option.d': 'Сейчас здесь никто не ходит',
    'quiz.q3.feedback.correct': 'Сухой пол и свободный проход: зона безопасна, знаки можно снимать.',
    'quiz.q3.feedback.partial': 'Часть выбора верна. Время или пустой коридор не означают, что пол безопасен. Проверяем две вещи: что пол сухой и что проход свободен.',
    'quiz.q3.feedback.partialMissing': 'Верно, но не хватает ещё одного. Проверяем две вещи: что пол сухой и что проход свободен.',
    'quiz.q3.feedback.wrong': 'Оставшийся риск: высокий. Пол может быть мокрым и после окончания смены, и когда никто не проходит.',
    'quiz.check': 'Проверить ответы',
    'quiz.restart': 'Начать заново',

    // ----- the result of the quiz and of saving it -----
    'summary.incompleteTitle': 'Ещё не проверено. Нужно заполнить:',
    'summary.scoreBefore': 'Правильных ответов: ',
    'summary.scoreAfter': ' из 3.',
    'summary.passed': 'Проверка пройдена.',
    'summary.failed': 'На этот раз не хватило. Чтобы пройти, нужно минимум 2 правильных ответа из 3.',
    'summary.partialNote': 'Частично верный ответ не считается правильным.',
    'summary.lockedNote': 'Ответы проверены и закрыты. Чтобы ответить снова, начните заново. Имя и личный номер сохраняются.',
    'lms.saved': 'Ответы, оценка и статус сохранены в учебной системе.',
    'lms.failed': 'Результаты не сохранились в учебной системе. Проверьте подключение к сети и попробуйте ещё раз.',
    'lms.retry': 'Сохранить ещё раз',
    'lms.offline': 'Модуль открыт вне учебной системы, поэтому результаты не сохраняются.',
    'lms.review': 'Модуль открыт в режиме просмотра, поэтому результаты не сохраняются.',
    'lms.practiceOnly': 'Результаты первой проверки уже сохранены в учебной системе. Эта проверка тренировочная и не сохранена. Для новой попытки откройте модуль заново со страницы курса.',

    // ----- feedback box -----
    'tone.correct': 'Верно',
    'tone.partial': 'Частично верно',
    'tone.wrong': 'Неверно',
    'tone.missing': 'Нет ответа',
    'feedback.risk': 'Оставшийся риск: {risk}',

    // ----- footer -----
    'footer.navLabel': 'Нижняя навигация',
    'footer.creditsTitle': 'Авторство и права.',
    'footer.creditsText': ' Иллюстрации и логотип созданы с помощью искусственного интеллекта в Higgsfield. Шрифт: Heebo, лицензия OFL. Каркас оформления: Bootstrap 5.3, лицензия MIT.'
  }
};
