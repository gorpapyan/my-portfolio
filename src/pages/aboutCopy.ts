import type { Language } from '../context/LanguageContext';

const copy = {
  en: {
    location: 'Kapan, Armenia',
    approach: 'I build web and API test automation and verify what happens when critical flows fail.',
    home: 'I was born and raised in Kapan, Armenia, with Mount Khustup in view.',
    checkout: 'See the checkout case',
    tryReplay: 'Try the checkout replay in the Lab',
    labEvidence: 'Explore the QA Engineering Lab',
    path: 'How I test',
    stages: [
      ['Find the risk', 'Manual web and mobile testing taught me to ask how a feature can fail before deciding what to automate.'],
      ['Verify the real outcome', 'In a checkout simulation, retry responses returned the same order ID. A separate database check exposed two stored orders.'],
      ['Check the test itself', 'For tests I write or AI helps draft, I check that they pass on the healthy version and fail for the intended reason on a version with a known defect.'],
    ],
    contributions: [
      ['Web automation', 'Build and maintain Playwright tests with reusable fixtures and workflows.'],
      ['API and integration testing', 'Validate REST contracts and follow asynchronous events through Kafka.'],
      ['Reliable delivery', 'Make test runs repeatable with predictable setup, isolated test data, and cleanup.'],
    ],
    commercialLabel: 'From commercial work',
    uses: [
      'Automate critical browser journeys.',
      'Check API contracts and asynchronous events.',
      'Verify native iOS flows and control service responses.',
      'Confirm stored outcomes and run checks in CI.',
    ],
    languages: [{ name: 'Armenian', level: 'Native' }, { name: 'Russian', level: 'Proficient' }, { name: 'English', level: 'Intermediate' }],
    ownership: 'Isolating data in parallel API tests',
    commercial: 'On a commercial API test suite, I investigated failures caused by parallel runs sharing test data and worked on isolating that data between runs.',
    tools: 'What I work with',
    groups: ['Web automation', 'API and integrations', 'Mobile testing', 'Verification and delivery'],
    ctaTitle: 'Let’s talk quality engineering',
    ctaText: 'I’m open to QA Automation Engineer and SDET roles, especially where web and API reliability matter.',
    ctaLabel: 'Contact me about a QA role',
  },
  am: {
    location: 'Կապան, Հայաստան',
    approach: 'Ավտոմատացնում եմ վեբ և API թեստերը և ստուգում, թե ինչ է տեղի ունենում, երբ կարևոր սցենարները խափանվում են։',
    home: 'Ծնվել ու մեծացել եմ Կապանում՝ Խուստուփ լեռան տեսարանով։',
    checkout: 'Դիտել պատվերի կրկնափորձի օրինակը',
    tryReplay: 'Փորձել պատվերի սիմուլյացիան Lab-ում',
    labEvidence: 'Դիտել որակի ինժեներական լաբորատորիան',
    path: 'Ինչպես եմ թեստավորում',
    stages: [
      ['Բացահայտել ռիսկը', 'Վեբ և բջջային հավելվածների ձեռքով թեստավորումն ինձ սովորեցրեց նախ հասկանալ, թե ինչ կարող է սխալ լինել, հետո որոշել՝ ինչ ավտոմատացնել։'],
      ['Ստուգել իրական արդյունքը', 'Պատվերի սիմուլյացիայում կրկնափորձերը վերադարձնում էին պատվերի նույն ID-ն։ Տվյալների բազայի անկախ ստուգումը ցույց տվեց, որ երկու պատվեր էր գրանցվել։'],
      ['Ստուգել հենց թեստը', 'Իմ գրած և AI-ի օգնությամբ կազմված թեստերի համար ստուգում եմ, որ դրանք անցնեն առողջ տարբերակում ու ձախողվեն սպասված պատճառով, երբ հայտնի սխալ ենք ներմուծում։'],
    ],
    contributions: [
      ['Վեբ ավտոմատացում', 'Կառուցում և սպասարկում եմ Playwright թեստեր՝ վերօգտագործվող ֆիքսչերներով ու սցենարներով։'],
      ['API և ինտեգրացիաներ', 'Ստուգում եմ REST API-ի պայմանագրերը և հետևում Kafka-ի ասինխրոն իրադարձություններին։'],
      ['Հուսալի գործարկումներ', 'Թեստերը դարձնում եմ կրկնելի՝ կանխատեսելի նախապատրաստմամբ, տվյալների մեկուսացմամբ ու մաքրումով։'],
    ],
    commercialLabel: 'Օրինակ աշխատանքից',
    uses: [
      'Ավտոմատացնում եմ դիտարկիչի կարևոր սցենարները։',
      'Ստուգում եմ API-ի պայմանագրերն ու ասինխրոն իրադարձությունները։',
      'Ստուգում եմ iOS-ի սցենարները և կառավարում ծառայությունների պատասխանները։',
      'Ստուգում եմ պահպանված արդյունքները և թեստերը գործարկում CI-ում։',
    ],
    languages: [{ name: 'Հայերեն', level: 'Մայրենի' }, { name: 'Ռուսերեն', level: 'Վարժ' }, { name: 'Անգլերեն', level: 'Միջին' }],
    ownership: 'Զուգահեռ API թեստերի տվյալների մեկուսացում',
    commercial: 'Աշխատանքային API թեստերում ուսումնասիրել եմ զուգահեռ գործարկումների խափանումները, որոնք առաջանում էին ընդհանուր թեստային տվյալների պատճառով, և աշխատել եմ տվյալները գործարկումների միջև մեկուսացնելու վրա։',
    tools: 'Իմ գործիքները',
    groups: ['Վեբ ավտոմատացում', 'API և ինտեգրացիաներ', 'Բջջային թեստավորում', 'Ստուգում և թողարկում'],
    ctaTitle: 'Խոսենք որակի ապահովման մասին',
    ctaText: 'Բաց եմ QA Automation Engineer և SDET դերերի համար, հատկապես այն թիմերում, որտեղ կարևոր է վեբ համակարգերի և API-ների հուսալիությունը։',
    ctaLabel: 'Կապ հաստատել QA դերի համար',
  },
  ru: {
    location: 'Капан, Армения',
    approach: 'Автоматизирую тестирование веб-приложений и API и проверяю, что происходит при сбоях в критических сценариях.',
    home: 'Я родился и вырос в Капане, Армения, с видом на гору Хуступ.',
    checkout: 'Посмотреть кейс о повторе заказа',
    tryReplay: 'Запустить симуляцию заказа в Lab',
    labEvidence: 'Открыть лабораторию Quality Engineering',
    path: 'Как я тестирую',
    stages: [
      ['Найти риск', 'Ручное тестирование веб- и мобильных приложений научило меня сначала понимать, где функция может дать сбой, а потом решать, что автоматизировать.'],
      ['Проверить реальный результат', 'В симуляции оформления заказа повторные запросы возвращали один и тот же ID. Независимая проверка БД показала, что сохранилось два заказа.'],
      ['Проверить сам тест', 'Для тестов, которые я пишу сам или с помощью ИИ, проверяю, что они проходят на исправной версии и падают по ожидаемой причине на версии с известным дефектом.'],
    ],
    contributions: [
      ['Веб-автоматизация', 'Создаю и поддерживаю тесты Playwright с переиспользуемыми фикстурами и сценариями.'],
      ['API и интеграции', 'Проверяю контракты REST API и отслеживаю асинхронные события в Kafka.'],
      ['Стабильные запуски', 'Обеспечиваю повторяемость тестов за счёт предсказуемой подготовки, изоляции и очистки данных.'],
    ],
    commercialLabel: 'Пример из коммерческой работы',
    uses: [
      'Автоматизирую ключевые сценарии в браузере.',
      'Проверяю контракты API и асинхронные события.',
      'Проверяю сценарии iOS и управляю ответами сервисов.',
      'Проверяю сохранённые результаты и запускаю тесты в CI.',
    ],
    languages: [{ name: 'Армянский', level: 'Родной' }, { name: 'Русский', level: 'Продвинутый' }, { name: 'Английский', level: 'Средний' }],
    ownership: 'Изоляция данных в параллельных API-тестах',
    commercial: 'В коммерческом наборе API-тестов я разбирал сбои, вызванные общими тестовыми данными при параллельных запусках, и работал над изоляцией данных между запусками.',
    tools: 'Мои инструменты',
    groups: ['Веб-автоматизация', 'API и интеграции', 'Мобильное тестирование', 'Проверки и поставка'],
    ctaTitle: 'Давайте поговорим о качестве',
    ctaText: 'Открыт к ролям QA Automation Engineer и SDET, особенно в командах, где важна надёжность веб-приложений и API.',
    ctaLabel: 'Обсудить QA-вакансию',
  },
} satisfies Record<Language, {
  location: string; approach: string; home: string; path: string;
  checkout: string; tryReplay: string; labEvidence: string;
  stages: [[string, string], [string, string], [string, string]];
  ownership: string; commercial: string; commercialLabel: string;
  contributions: [string, string][];
  languages: { name: string; level: string }[];
  uses: [string, string, string, string];
  tools: string; groups: [string, string, string, string];
  ctaTitle: string; ctaText: string; ctaLabel: string;
}>;

export const getAboutCopy = (language: Language) => copy[language];
