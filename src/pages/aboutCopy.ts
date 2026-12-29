import type { Language } from '../context/LanguageContext';

const copy = {
  en: {
    location: 'Kapan, Armenia',
    approach: 'I build web and API test automation and verify what happens when critical flows fail.',
    home: 'I was born and raised in Kapan, Armenia, with Mount Khustup in view.',
    checkout: 'See the checkout case',
    checkoutEvidence: 'Read the checkout verification',
    labEvidence: 'Explore the QA Engineering Lab',
    path: 'How I got here',
    stages: [
      ['Find the risk', 'Manual web and mobile testing taught me to ask how a feature can fail before deciding what to automate.'],
      ['Verify the real outcome', 'In a checkout simulation, retry responses returned the same order ID. A separate database check exposed two stored orders.'],
      ['Check the test itself', 'In the Lab, I check that a test passes on the healthy version and fails for the intended reason when a known defect is introduced.'],
    ],
    ownership: 'Isolating data in parallel API tests',
    commercial: 'On a commercial API test suite, I investigated failures caused by parallel runs sharing test data and worked on isolating that data between runs.',
    tools: 'What I work with',
    groups: ['Web automation', 'API and integrations', 'Mobile testing', 'Verification and delivery'],
    ctaTitle: 'Let’s talk quality engineering',
    ctaText: 'I’m open to QA Automation Engineer and SDET roles, especially where web and API reliability matter.',
    ctaLabel: 'Get in touch',
  },
  am: {
    location: 'Կապան, Հայաստան',
    approach: 'Ավտոմատացնում եմ վեբ և API թեստերը և ստուգում, թե ինչ է տեղի ունենում, երբ կարևոր սցենարները խափանվում են։',
    home: 'Ծնվել ու մեծացել եմ Կապանում՝ Խուստուփ լեռան տեսարանով։',
    checkout: 'Դիտել պատվերի կրկնափորձի օրինակը',
    checkoutEvidence: 'Տեսնել՝ ինչպես եմ ստուգել կրկնափորձը',
    labEvidence: 'Դիտել որակի ինժեներական լաբորատորիան',
    path: 'Իմ մասնագիտական ուղին',
    stages: [
      ['Բացահայտել ռիսկը', 'Վեբ և բջջային հավելվածների ձեռքով թեստավորումն ինձ սովորեցրեց նախ հասկանալ, թե ինչ կարող է սխալ լինել, հետո որոշել՝ ինչ ավտոմատացնել։'],
      ['Ստուգել իրական արդյունքը', 'Պատվերի սիմուլյացիայում կրկնափորձերը վերադարձնում էին պատվերի նույն ID-ն։ Տվյալների բազայի անկախ ստուգումը ցույց տվեց, որ երկու պատվեր էր գրանցվել։'],
      ['Ստուգել հենց թեստը', 'Լաբորատորիայում ստուգում եմ, որ թեստն անցնի ճիշտ աշխատող տարբերակում և ձախողվի սպասված պատճառով, երբ դիտավորյալ սխալ ենք ներմուծում։'],
    ],
    ownership: 'Զուգահեռ API թեստերի տվյալների մեկուսացում',
    commercial: 'Աշխատանքային API թեստերում ուսումնասիրել եմ զուգահեռ գործարկումների խափանումները, որոնք առաջանում էին ընդհանուր թեստային տվյալների պատճառով, և աշխատել եմ տվյալները գործարկումների միջև մեկուսացնելու վրա։',
    tools: 'Իմ գործիքները',
    groups: ['Վեբ ավտոմատացում', 'API և ինտեգրացիաներ', 'Բջջային թեստավորում', 'Ստուգում և թողարկում'],
    ctaTitle: 'Խոսենք որակի ապահովման մասին',
    ctaText: 'Բաց եմ QA Automation Engineer և SDET դերերի համար, հատկապես այն թիմերում, որտեղ կարևոր է վեբ համակարգերի և API-ների հուսալիությունը։',
    ctaLabel: 'Կապ հաստատել',
  },
  ru: {
    location: 'Капан, Армения',
    approach: 'Автоматизирую тестирование веб-приложений и API и проверяю, что происходит при сбоях в критических сценариях.',
    home: 'Я родился и вырос в Капане, Армения, с видом на гору Хуступ.',
    checkout: 'Посмотреть кейс о повторе заказа',
    checkoutEvidence: 'Читать разбор проверки заказа',
    labEvidence: 'Открыть лабораторию Quality Engineering',
    path: 'Мой профессиональный путь',
    stages: [
      ['Найти риск', 'Ручное тестирование веб- и мобильных приложений научило меня сначала понимать, где функция может дать сбой, а потом решать, что автоматизировать.'],
      ['Проверить реальный результат', 'В симуляции оформления заказа повторные запросы возвращали один и тот же ID. Независимая проверка БД показала, что сохранилось два заказа.'],
      ['Проверить сам тест', 'В лаборатории я проверяю, что тест проходит на исправной версии и падает по ожидаемой причине после внесения известного дефекта.'],
    ],
    ownership: 'Изоляция данных в параллельных API-тестах',
    commercial: 'В коммерческом наборе API-тестов я разбирал сбои, вызванные общими тестовыми данными при параллельных запусках, и работал над изоляцией данных между запусками.',
    tools: 'Мои инструменты',
    groups: ['Веб-автоматизация', 'API и интеграции', 'Мобильное тестирование', 'Проверки и поставка'],
    ctaTitle: 'Давайте поговорим о качестве',
    ctaText: 'Открыт к ролям QA Automation Engineer и SDET, особенно в командах, где важна надёжность веб-приложений и API.',
    ctaLabel: 'Связаться',
  },
} satisfies Record<Language, {
  location: string; approach: string; home: string; path: string;
  checkout: string; checkoutEvidence: string; labEvidence: string;
  stages: [[string, string], [string, string], [string, string]];
  ownership: string; commercial: string;
  tools: string; groups: [string, string, string, string];
  ctaTitle: string; ctaText: string; ctaLabel: string;
}>;

export const getAboutCopy = (language: Language) => copy[language];
