import type { Language } from '../context/LanguageContext';

const copy: Record<string, [string, string, string]> = {
  'sample': ['Recorded test results', 'Результаты тестов', 'Թեստերի գրանցված արդյունքներ'],
  'integrationTests': ['Integration tests', 'Интеграционные тесты', 'Ինտեգրացիոն թեստեր'],
  'contracts': ['Contracts', 'Контракты', 'Պայմանագրեր'],
  'journeys': ['User journeys', 'Сценарии пользователей', 'Օգտատիրոջ սցենարներ'],
  'reliability': ['First-attempt results across five recorded runs', 'Результаты первых попыток в пяти запусках', 'Առաջին փորձի արդյունքները հինգ գործարկումներում'],
  'firstPass': ['Passed first try', 'С первой попытки', 'Առաջին փորձից'],
  'retries': ['Retries', 'Повторы', 'Կրկնափորձեր'],
  'flaky': ['Flaky tests', 'Нестабильные тесты', 'Անկայուն թեստեր'],
  'run': ['Run', 'Запуск', 'Գործարկում'],
  'flakyInfo': [
    'A flaky test fails initially and passes on retry. These counts come from the linked Playwright reports and cover only the runs shown.',
    'Нестабильный тест падает с первой попытки и проходит при повторе. Данные из отчётов Playwright относятся только к указанным запускам.',
    'Անկայուն թեստը ձախողվում է առաջին փորձից և հաջողվում է կրկնափորձից։ Playwright-ի տվյալները վերաբերում են միայն նշված գործարկումներին։',
  ],
  'loadTime': ['Initial document load in this browser', 'Загрузка исходного документа в этом браузере', 'Սկզբնական փաստաթղթի բեռնումն այս դիտարկիչում'],
  'history': ['Workflow history', 'История запусков', 'Գործարկումների պատմություն'],
  'historyInfo': [
    'The last 10 runs of each workflow, newest on the right. Rates count successful and failed runs only. Open a mark for the GitHub log.',
    'Последние 10 запусков каждого процесса, новые справа. В расчёт входят только успешные и неудачные запуски. Значки ведут к отчётам GitHub.',
    'Յուրաքանչյուր գործընթացի վերջին 10 գործարկումները։ Նորերը աջ կողմում են։ Հաշվարկում ներառված են միայն հաջող և ձախողված գործարկումները։ Նշանները բացում են GitHub-ի հաշվետվությունները։',
  ],
  'quality': ['Quality engineering', 'Проверки качества', 'Որակի ստուգումներ'],
  'agent-evals': ['Offline AI evaluations', 'Офлайн-оценка ИИ', 'ԱԲ-ի անցանց գնահատում'],
  'refresh': ['Refresh', 'Обновить', 'Թարմացնել'],
  'checked': ['Checked', 'Проверено', 'Ստուգվել է'],
  'passed': ['Passed', 'Успешно', 'Հաջող'],
  'failed': ['Failed', 'Ошибка', 'Ձախողում'],
  'pending': ['In progress', 'В процессе', 'Ընթացքում է'],
  'excluded': ['Excluded', 'Вне расчёта', 'Հաշվարկից դուրս'],
  'attempt': ['Attempt', 'Попытка', 'Փորձ'],
  'runsPassed': ['runs passed', 'успешных запусков', 'հաջող գործարկում'],
  'noRuns': ['No scored runs yet', 'Пока нет результатов', 'Արդյունքներ դեռ չկան'],
  'stale': ['Refresh failed. Showing the previous results.', 'Не удалось обновить. Показаны предыдущие результаты.', 'Թարմացումը ձախողվեց։ Ցուցադրված են նախորդ արդյունքները։'],
  'noHistory': ['History unavailable. Open GitHub or retry.', 'История недоступна. Откройте GitHub или повторите попытку.', 'Պատմությունը հասանելի չէ։ Բացեք GitHub-ը կամ կրկին փորձեք։'],
  'role': [
    "QA Automation Engineer",
    "Инженер по автоматизации тестирования",
    "Թեստավորման ավտոմատացման ինժեներ",
  ],
  'place': [
    "Kapan, Armenia",
    "Капан, Армения",
    "Կապան, Հայաստան",
  ],
  'name': [
    "Gor Papyan",
    "Гор Папян",
    "Գոռ Պապյան",
  ],
  'intro': [
    "I build Playwright and TypeScript frameworks for web and API testing. I also test what happens when a payment arrives twice or an AI proposes a faulty check.",
    "Я создаю фреймворки на Playwright и TypeScript для тестирования веб-приложений и API. Проверяю, что произойдёт, если платёж придёт дважды или ИИ предложит ошибочный тест.",
    "Playwright-ով և TypeScript-ով ստեղծում եմ վեբ հավելվածների և API-ների թեստավորման համակարգեր։ Ստուգում եմ նաև, թե ինչ կլինի, եթե վճարումը կրկնվի կամ ԱԲ-ն սխալ թեստ առաջարկի։",
  ],
  'work': [
    "Work",
    "Проекты",
    "Նախագծեր",
  ],
  'checkoutCta': [
    'See the checkout retry case',
    'Разбор повторного оформления заказа',
    'Դիտել պատվերի կրկնափորձի վերլուծությունը',
  ],
  'tryReplay': [
    'Try the checkout replay',
    'Попробовать симуляцию заказа',
    'Փորձարկել պատվերի կրկնափորձը',
  ],
  'syntheticDemo': ['Synthetic demo', 'Симуляция', 'Փորձնական մոդելավորում'],
  'checkout.outcome': [
    'In the synthetic marketplace, the retry returned the same order ID. Only the independent PostgreSQL check caught the duplicate write.',
    'В тестовом маркетплейсе повтор вернул тот же ID заказа. Двойную запись выявила только независимая проверка PostgreSQL.',
    'Փորձնական հարթակում կրկնափորձը վերադարձրեց պատվերի նույն ID-ն։ Կրկնակի գրառումը բացահայտեց միայն PostgreSQL-ի անկախ ստուգումը։',
  ],
  'seeWork': [
    "Explore work",
    "Смотреть проекты",
    "Դիտել նախագծերը",
  ],
  'all': [
    "All work",
    "Все проекты",
    "Բոլոր նախագծերը",
  ],
  'selected': [
    "Selected work",
    "Избранные проекты",
    "Ընտրված նախագծեր",
  ],
  'notes': [
    "Engineering Notes",
    "Инженерные заметки",
    "Ինժեներական գրառումներ",
  ],
  'notesNav': [
    "Notes",
    "Заметки",
    "Գրառումներ",
  ],
  'lab': [
    "QA Lab",
    "QA Лаборатория",
    "QA լաբորատորիա",
  ],
  'menu': [
    "Menu",
    "Меню",
    "Մենյու",
  ],
  'edit': [
    "Edit translations",
    "Изменить переводы",
    "Խմբագրել թարգմանությունները",
  ],
  'getInTouch': [
    "Get in touch",
    "Связаться",
    "Կապվել",
  ],
  'source': [
    "Source code",
    "Исходный код",
    "Ծրագրի կոդը",
  ],
  'report': [
    "View evidence",
    "Результаты",
    "Տեսնել արդյունքները",
  ],
  'openLab': [
    "Explore the lab",
    "В лабораторию",
    "Բացել լաբորատորիան",
  ],
  'labOverview': [
    'Try the checkout simulation, inspect recorded and live CI evidence, and run checks on this page.',
    'Попробуйте симуляцию заказа, изучите сохранённые и текущие результаты CI и проверьте эту страницу.',
    'Փորձարկեք պատվերի մոդելավորումը, ուսումնասիրեք CI-ի գրանցված ու ընթացիկ արդյունքները և ստուգեք այս էջը։',
  ],
  'labIntro': [
    "See what a checkout retry can hide, then inspect the Playwright tests behind this site.",
    "Посмотрите, что скрывает повтор заказа, и изучите тесты Playwright для этого сайта.",
    "Տեսեք՝ ինչ կարող է թաքցնել պատվերի կրկնությունը, և ուսումնասիրեք այս կայքի Playwright թեստերը։",
  ],
  'labTeaser': [
    "Would your test catch a duplicate order?",
    "Ваш тест обнаружит дубликат заказа?",
    "Ձեր թեստը կնկատի՞ կրկնվող պատվերը։",
  ],
  'more': [
    "More projects",
    "Другие проекты",
    "Այլ նախագծեր",
  ],
  'unavailable': [
    "This section is unavailable.",
    "Раздел недоступен.",
    "Բաժինը հասանելի չէ։",
  ],
  'loadError': [
    "Some published content could not be loaded.",
    "Часть материалов не загрузилась.",
    "Որոշ նյութեր չհաջողվեց բեռնել։",
  ],
  'risk': [
    "Risk",
    "Риск",
    "Ռիսկ",
  ],
  'decision': [
    "My approach",
    "Мой подход",
    "Իմ մոտեցումը",
  ],
  'evidence': [
    "What I checked",
    "Что я проверил",
    "Ինչ եմ ստուգել",
  ],
  'lesson': [
    "What I learned",
    "Вывод",
    "Ինչ սովորեցի",
  ],
  'demo': [
    "Public demo",
    "Открытый демопроект",
    "Բաց ցուցադրական նախագիծ",
  ],
  'cases': [
    "Case studies",
    "Разборы проектов",
    "Նախագծերի վերլուծություն",
  ],
  'contactIntro': [
    "Tell me about your team and the testing problem you’re working on.",
    "Расскажите о команде и задаче в тестировании, которую вы решаете.",
    "Պատմեք ձեր թիմի և թեստավորման խնդրի մասին։",
  ],
  'bio': [
    "I was born and raised in Kapan, Armenia. The mountain on this site is Khustup, the view I grew up with.",
    "Я родился и вырос в Капане, в Армении. Хуступ на этом сайте — гора, которую я видел с детства.",
    "Ծնվել ու մեծացել եմ Կապանում։ Այս կայքում պատկերված է Խուստուփը՝ լեռը, որն ամեն օր տեսել եմ մանկուց։",
  ],
  'job': [
    "At Zealous Tech, I’ve built web and API tests, investigated flaky CI runs and tested event-driven services. I use exploratory testing on Android and iOS to catch issues outside the automated paths.",
    "В Zealous Tech я разрабатывал тесты веб-приложений и API, разбирал нестабильные прогоны CI и проверял событийные сервисы. На Android и iOS применяю исследовательское тестирование.",
    "Zealous Tech-ում մշակել եմ վեբ և API թեստեր, ուսումնասիրել CI-ի անկայուն գործարկումները և ստուգել իրադարձությունների վրա հիմնված ծառայությունները։ Android-ում և iOS-ում կիրառում եմ հետազոտական թեստավորում։",
  ],
  'school': [
    "Information Technology · National Polytechnic University of Armenia",
    "Информационные технологии · Национальный политехнический университет Армении",
    "Տեղեկատվական տեխնոլոգիաներ · Հայաստանի ազգային պոլիտեխնիկական համալսարան",
  ],
  'method': [
    "I use Python and pytest for API checks, SQL to verify stored data and XCUITest for iOS. When an AI assistant drafts a test, I review which failure the assertion can actually detect.",
    "Для проверки API я использую Python и pytest, для данных — SQL, для iOS — XCUITest. Когда ИИ предлагает тест, я проверяю, какую именно ошибку он способен обнаружить.",
    "API-ների համար օգտագործում եմ Python և pytest, տվյալները ստուգում եմ SQL-ով, իսկ iOS-ի համար կիրառում եմ XCUITest։ Երբ ԱԲ-ն թեստ է առաջարկում, ստուգում եմ՝ կոնկրետ ինչ սխալ կարող է այն հայտնաբերել։",
  ],
  'published': [
    "Published articles",
    "Статьи",
    "Հոդվածներ",
  ],
  'notesIntro': [
    "Short walkthroughs from my public testing projects.",
    "Короткие разборы из моих открытых проектов по тестированию.",
    "Կարճ բացատրություններ իմ բաց թեստավորման նախագծերից։",
  ],
  'try': [
    "Simulate a duplicate write",
    "Смоделировать двойную запись",
    "Մոդելավորել կրկնակի գրառում",
  ],
  'sim': [
    "In-browser example",
    "Пример в браузере",
    "Օրինակ դիտարկիչում",
  ],
  'simInfo': [
    "This simulation runs entirely in your browser, without an API or database connection. Both illustrated responses show order #42. Toggle a hidden duplicate and compare the checks.",
    "Симуляция работает только в браузере, без подключения к API или базе. Оба демонстрационных ответа показывают заказ №42. Включите скрытый дубликат и сравните проверки.",
    "Մոդելավորումն աշխատում է միայն դիտարկիչում՝ առանց API-ի կամ տվյալների բազայի կապի։ Երկու ցուցադրված պատասխաններն էլ ցույց են տալիս №42 պատվերը։ Միացրեք թաքնված կրկնօրինակը և համեմատեք ստուգումները։",
  ],
  'rows': [
    "Stored orders",
    "Заказы в базе",
    "Պահված պատվերներ",
  ],
  'pass': [
    "Pass",
    "Успех",
    "Անցել է",
  ],
  'fail': [
    "Fail",
    "Ошибка",
    "Ձախողվել է",
  ],
  'siteTests': [
    "How this site is tested",
    "Как проверяется этот сайт",
    "Ինչպես է ստուգվում այս կայքը",
  ],
  'runChecks': [
    "Test this page",
    "Проверить страницу",
    "Ստուգել այս էջը",
  ],
  'pageLang': [
    "HTML language matches the selected language",
    "Язык HTML совпадает с выбранным языком",
    "HTML-ի լեզուն համընկնում է ընտրված լեզվի հետ",
  ],
  'pageHeading': [
    "One main heading with the correct title",
    "Один главный заголовок с верным названием",
    "Մեկ գլխավոր վերնագիր՝ ճիշտ անվանումով",
  ],
  'pageSkip': [
    "Skip link points to a focusable main section",
    "Ссылка ведёт к основному содержимому с поддержкой фокуса",
    "Հղումը տանում է հիմնական բաժին, որը կարող է ստանալ ստեղնաշարի ֆոկուսը",
  ],
  'pageWidth': [
    "Page fits the current screen width",
    "Страница помещается по ширине экрана",
    "Էջը տեղավորվում է էկրանի լայնության մեջ",
  ],
  'suite': [
    "The button checks this page in your browser. The Playwright tests below cover the rest of the site using local test data.",
    "Кнопка запускает проверки этой страницы в браузере. Тесты Playwright ниже проверяют другие разделы сайта на локальных данных.",
    "Կոճակը գործարկում է այս էջի ստուգումները ձեր դիտարկիչում։ Ստորև ներկայացված Playwright թեստերը ստուգում են կայքի մյուս բաժինները տեղային տվյալներով։",
  ],
  'snapshot': [
    "Recorded CI run · Lab commit 60cce8e",
    "Запуск CI · Коммит лаборатории 60cce8e",
    "CI-ի գրանցված գործարկում · Լաբորատորիայի 60cce8e կոմիտ",
  ],
  'results': [
    "48 integration checks passed on the first attempt. All eight injected defects failed at the expected assertion.",
    "48 интеграционных проверок прошли с первой попытки. Все восемь внесённых ошибок выявлены ожидаемыми проверками.",
    "48 ինտեգրացիոն ստուգում անցել է առաջին փորձից։ Բոլոր ութ դիտավորյալ սխալները հայտնաբերվել են նախատեսված ստուգումներով։",
  ],
  'read': [
    "Read the case study",
    "Читать разбор",
    "Կարդալ վերլուծությունը",
  ],
  'snapshotLink': [
    "View CI run",
    "Открыть запуск CI",
    "Դիտել CI-ի գործարկումը",
  ],
  'labTests': [
    "Navigation, CV and languages",
    "Навигация, резюме и языки",
    "Նավարկում, CV և լեզուներ",
  ],
  'modelTests': [
    "3D controls and mobile fallback",
    "Управление 3D и мобильная версия",
    "3D կառավարում և բջջային տարբերակ",
  ],
  'resumeError': [
    "Couldn’t download the CV. Please contact me by email.",
    "Не удалось загрузить резюме. Напишите мне на почту.",
    "Չհաջողվեց ներբեռնել CV-ն։ Խնդրում եմ գրել էլ․ փոստով։",
  ],
  'drag': [
    "Drag to rotate",
    "Потяните для поворота",
    "Պտտելու համար քաշեք",
  ],
  'myContribution': ['My contribution', 'Мой вклад', 'Իմ ներդրումը'],
  'offlineDemo': ['Offline evaluation', 'Офлайн-оценка', 'Անցանց գնահատում'],
  'checkout.ownership': [
    'I wrote the retry test and verified the number of stored orders in PostgreSQL.',
    'Я написал тест повторного запроса и проверил число сохранённых заказов в PostgreSQL.',
    'Գրել եմ կրկնափորձի թեստը և PostgreSQL-ում ստուգել պահպանված պատվերների քանակը։',
  ],
  'isolation.ownership': [
    'I built the reservation demo and compared shared data with one slot per test.',
    'Я создал демонстрацию бронирования и сравнил общие данные с отдельным местом для каждого теста.',
    'Ստեղծել եմ ամրագրման օրինակը և համեմատել ընդհանուր տվյալներն առանձին տեղերով թեստերի հետ։',
  ],
  'events.ownership': [
    'I wrote a test that sends three matching callbacks and checks for one stored payment effect.',
    'Я написал тест, который отправляет три одинаковых уведомления и проверяет, что результат оплаты сохранён один раз.',
    'Գրել եմ թեստ, որը երեք նույնական ծանուցում է ուղարկում և ստուգում, որ վճարման արդյունքը պահպանվել է մեկ անգամ։',
  ],
  'ai.ownership': [
    'I separated test proposals from execution and verified that seeded defects fail at the intended assertion.',
    'Я отделил предложения тестов от выполнения и проверил, что при внесённых дефектах тесты падают на нужной проверке.',
    'Տարանջատել եմ թեստերի առաջարկն ու կատարումը և ստուգել, որ ներդրված սխալը հայտնաբերվում է նախատեսված ստուգման պահին։',
  ],
  'checkout.title': [
    "Catching a duplicate checkout order",
    "Как обнаружить двойной заказ",
    "Ինչպես հայտնաբերել կրկնակի պատվերը",
  ],
  'checkout.risk': [
    "A checkout retry returned the original order ID but wrote a second order. An API-only check missed it.",
    "Повтор запроса вернул исходный ID, но создал второй заказ. Проверка только ответа API пропустила ошибку.",
    "Հարցման կրկնությունը վերադարձրեց նույն ID-ն, բայց ստեղծեց երկրորդ պատվեր։ Միայն API-ի պատասխանի ստուգումը բաց թողեց սխալը։",
  ],
  'checkout.decision': [
    "I built a demo marketplace and simulated a lost response after checkout. I retried with the same idempotency key and checked recovery in the browser.",
    "В учебном маркетплейсе я имитировал потерю ответа после оформления заказа. Повторил запрос с тем же ключом идемпотентности и проверил восстановление в браузере.",
    "Իմ ստեղծած փորձնական հարթակում մոդելավորեցի պատվերի պատասխանի կորուստը։ Նույն իդեմպոտենտության բանալիով կրկնեցի հարցումը և ստուգեցի արդյունքը դիտարկիչում։",
  ],
  'checkout.evidence': [
    "I compared response IDs and counted orders in PostgreSQL for the test tenant and product. With the duplicate-write fault enabled, the ID check passed and the SQL check failed.",
    "Я сравнил ID ответов и посчитал заказы в PostgreSQL для тестовой организации и товара. При двойной записи проверка ID прошла, а SQL выявил дефект.",
    "Համեմատեցի պատասխանների ID-ները և PostgreSQL-ում հաշվեցի տվյալ կազմակերպության ու ապրանքի պատվերները։ Կրկնակի գրառման դեպքում ID-ի ստուգումն անցավ, իսկ SQL-ը բացահայտեց սխալը։",
  ],
  'checkout.lesson': [
    "Check the business effect independently. A matching response can hide a second write.",
    "Проверяйте результат операции независимо. Одинаковые ответы могут скрывать вторую запись.",
    "Առանձին ստուգեք գործողության արդյունքը։ Նույն պատասխանները կարող են թաքցնել երկրորդ գրառումը։",
  ],
  'isolation.title': [
    "Two workers, one reservation",
    "Два воркера, одна бронь",
    "Երկու զուգահեռ թեստ, մեկ ամրագրում",
  ],
  'isolation.risk': [
    "Two parallel Playwright tests competed for one slot. Separate workers still shared the same data.",
    "Два параллельных теста Playwright боролись за одно место. Разные воркеры использовали общие данные.",
    "Playwright-ի երկու զուգահեռ թեստ փորձեցին ամրագրել նույն տեղը։ Առանձին գործընթացներն օգտագործում էին նույն տվյալները։",
  ],
  'isolation.decision': [
    "I built a temporary reservation store. I ran two workers without retries, first with a shared slot and then with one slot per test.",
    "Я создал временное хранилище бронирований. Запустил два воркера без повторов сначала с общим местом, затем с отдельным местом для каждого теста.",
    "Ստեղծեցի ամրագրումների ժամանակավոր պահոց։ Երկու թեստերը գործարկեցի առանց կրկնափորձերի՝ սկզբում ընդհանուր, ապա առանձին տեղերով։",
  ],
  'isolation.evidence': [
    "Across three recorded comparisons, one test failed in every shared run. Both passed every isolated run. The demo exercises the store directly, without a browser.",
    "Во всех трёх сравнениях с общим местом один тест падал. С отдельными местами оба проходили. Тесты обращаются к хранилищу напрямую, без браузера.",
    "Երեք համեմատություններում ընդհանուր տեղի դեպքում միշտ մեկ թեստ ձախողվեց։ Առանձին տեղերով երկուսն էլ միշտ անցան։ Օրինակը պահոցը ստուգում է առանց դիտարկիչի։",
  ],
  'isolation.lesson': [
    "Before increasing retries, check which records each worker can change.",
    "Прежде чем добавлять повторы, проверьте, какие записи меняет каждый воркер.",
    "Նախքան կրկնափորձեր ավելացնելը պարզեք՝ որ գրառումներն է փոխում յուրաքանչյուր թեստ։",
  ],
  'events.title': [
    "One payment, three callbacks",
    "Один платёж, три уведомления",
    "Մեկ վճարում, երեք ծանուցում",
  ],
  'events.risk': [
    "A provider can deliver the same payment event concurrently. A paid status alone can hide duplicate processing.",
    "Провайдер может одновременно отправить несколько копий события. Статус оплаты может скрывать повторную обработку.",
    "Մատակարարը կարող է վճարման նույն իրադարձությունն ուղարկել միաժամանակ մի քանի անգամ։ Վճարված կարգավիճակը կարող է թաքցնել կրկնակի մշակումը։",
  ],
  'events.decision': [
    "I sent the same event ID and order ID three times in parallel through the Lab’s simulated payment provider.",
    "Через симулятор платёжного провайдера я параллельно отправил три уведомления с одним ID события и заказа.",
    "Լաբորատորիայի վճարային համակարգի սիմուլյատորով նույն իրադարձության և պատվերի ID-ներով երեք զուգահեռ ծանուցում ուղարկեցի։",
  ],
  'events.evidence': [
    "The PAY-1 test checks the final order and expects exactly one payment effect in storage. This exercises the local webhook handler with synthetic events.",
    "Тест PAY-1 проверяет заказ и требует ровно одну запись об оплате. Используются локальный обработчик вебхуков и синтетические события.",
    "PAY-1 թեստը ստուգում է պատվերը և ակնկալում վճարման մեկ գրառում։ Ստուգվում է տեղային webhook-ի մշակիչը՝ փորձնական իրադարձություններով։",
  ],
  'events.lesson': [
    "Verify event identity and persisted effects whenever delivery can repeat.",
    "Когда доставка может повториться, проверьте идентификатор события и сохранённый результат.",
    "Կրկնվող առաքման դեպքում ստուգեք իրադարձության նույնականացուցիչը և պահպանված արդյունքը։",
  ],
  'ai.title': [
    "Evaluating AI test plans",
    "Оценка тест-планов ИИ",
    "ԱԲ-ի թեստային պլանների գնահատում",
  ],
  'ai.risk': [
    "A proposed test can fail for the wrong reason. A timeout tells us little about defect detection.",
    "Предложенный тест может упасть по другой причине. Тайм-аут мало говорит о способности обнаружить дефект.",
    "Առաջարկված թեստը կարող է ձախողվել այլ պատճառով։ Ժամանակի սպառումը դեռ չի վկայում թերության հայտնաբերման մասին։",
  ],
  'ai.decision': [
    "I separated plan proposals from execution. A trusted runner accepts a fixed set of operations and checks the exact failing assertion in a disposable environment.",
    "Я отделил предложение плана от исполнения. Временная среда допускает только заданные операции, а исполнитель проверяет точную причину падения теста.",
    "Պլանի առաջարկը տարանջատեցի կատարումից։ Կատարողն ընդունում է միայն սահմանված գործողություններ և ժամանակավոր միջավայրում ստուգում ձախողման ճշգրիտ պատճառը։",
  ],
  'ai.evidence': [
    "At commit 60cce8e, the offline study recorded 36 clean passes and 12 expected defect detections across 48 scripted runs. It made zero live model calls.",
    "На коммите 60cce8e из 48 заданных прогонов 36 прошли на исправной версии, а 12 обнаружили ожидаемые дефекты. Обращений к модели не было.",
    "60cce8e տարբերակի 48 նախապես սահմանված գործարկումներից 36-ն անցել է ճիշտ տարբերակով, իսկ 12-ը հայտնաբերել է նախատեսված սխալները։ Մոդելին հարցում չի ուղարկվել։",
  ],
  'ai.lesson': [
    "This validates the evaluation harness. Measuring a live model’s effectiveness requires a separate study.",
    "Так я проверил механизм оценки. Для измерения качества реальной модели нужно отдельное исследование.",
    "Սա ստուգում է գնահատման համակարգը։ Իրական մոդելի արդյունավետությունը չափելու համար առանձին հետազոտություն է պետք։",
  ],
};

const column = { en: 0, ru: 1, am: 2 } as const;

export function portfolioCopy(key: string, lang: Language) {
  return key.startsWith('portfolio.') ? copy[key.slice('portfolio.'.length)]?.[column[lang]] : undefined;
}
