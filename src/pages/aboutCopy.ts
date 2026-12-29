import type { Language } from '../context/LanguageContext';

const copy = {
  en: {
    location: 'Kapan, Armenia',
    story: 'I work in quality engineering, where I look past a green test to ask what it actually proves.',
    focus: 'My current focus is reliable test automation and evaluating where AI can help without replacing engineering judgment.',
    path: 'How I got here',
    stages: [
      ['A foundation in testing', 'Manual web and mobile testing taught me to ask how a feature can fail before deciding what to automate.'],
      ['Automation across layers', 'I moved into Playwright and Python automation, testing browser journeys, APIs and integrations at the layer that gives the clearest evidence.'],
      ['Quality as an engineering practice', 'Now I focus on making test evidence reliable in CI and exploring how to review and evaluate AI-assisted QA.'],
    ],
    tools: 'What I work with',
    groups: ['Web automation', 'API and integrations', 'Mobile testing', 'Verification and delivery'],
    ctaTitle: 'Let’s talk quality engineering',
    ctaText: 'If your team is making a complex product easier to test and safer to ship, I’d like to hear what you’re working on.',
    ctaLabel: 'Get in touch',
  },
  am: {
    location: 'Կապան, Հայաստան',
    story: 'Զբաղվում եմ որակի ապահովմամբ և հաջողված թեստ տեսնելիս հարցնում եմ՝ իրականում ի՞նչ է այն ապացուցում։',
    focus: 'Այժմ կենտրոնացած եմ հուսալի թեստային ավտոմատացման վրա և ուսումնասիրում եմ, թե որտեղ կարող է ԱԲ-ն օգնել՝ առանց մասնագիտական դատողությունը փոխարինելու։',
    path: 'Իմ մասնագիտական ուղին',
    stages: [
      ['Թեստավորման հիմքերը', 'Վեբ և բջջային հավելվածների ձեռքով թեստավորումն ինձ սովորեցրեց նախ հասկանալ, թե ինչ կարող է սխալ լինել, հետո որոշել՝ ինչ ավտոմատացնել։'],
      ['Ավտոմատացում տարբեր մակարդակներում', 'Playwright-ով և Python-ով սկսեցի ավտոմատացնել վեբ սցենարների, API-ների և ինտեգրացիաների թեստերը՝ ընտրելով այն մակարդակը, որն ամենահստակ ապացույցն է տալիս։'],
      ['Որակը որպես ինժեներական աշխատանք', 'Այժմ կենտրոնացած եմ CI-ում թեստերի արդյունքների հուսալիության և ԱԲ-ի օգնությամբ կատարված QA աշխատանքի գնահատման վրա։'],
    ],
    tools: 'Իմ գործիքները',
    groups: ['Վեբ ավտոմատացում', 'API և ինտեգրացիաներ', 'Բջջային թեստավորում', 'Ստուգում և թողարկում'],
    ctaTitle: 'Խոսենք որակի ապահովման մասին',
    ctaText: 'Եթե ձեր թիմն աշխատում է բարդ արտադրանքն ավելի հեշտ թեստավորելու և հուսալի թողարկելու վրա, կուզեի ծանոթանալ ձեր աշխատանքին։',
    ctaLabel: 'Կապ հաստատել',
  },
  ru: {
    location: 'Капан, Армения',
    story: 'Я занимаюсь качеством ПО и за каждым зелёным тестом стараюсь увидеть, что он на самом деле доказывает.',
    focus: 'Сейчас я сосредоточен на надёжной автоматизации тестирования и изучаю, где ИИ может помочь, не заменяя инженерное суждение.',
    path: 'Мой профессиональный путь',
    stages: [
      ['Основы тестирования', 'Ручное тестирование веб- и мобильных приложений научило меня сначала понимать, где функция может дать сбой, а потом решать, что автоматизировать.'],
      ['Автоматизация на разных уровнях', 'Я перешёл к автоматизации на Playwright и Python: проверяю пользовательские сценарии, API и интеграции там, где результат можно подтвердить точнее всего.'],
      ['Качество как инженерная практика', 'Сегодня я работаю над надёжностью результатов тестов в CI и изучаю, как проверять и оценивать работу QA с помощью ИИ.'],
    ],
    tools: 'Мои инструменты',
    groups: ['Веб-автоматизация', 'API и интеграции', 'Мобильное тестирование', 'Проверки и поставка'],
    ctaTitle: 'Давайте поговорим о качестве',
    ctaText: 'Если ваша команда хочет упростить тестирование сложного продукта и увереннее выпускать обновления, мне интересно узнать о вашей работе.',
    ctaLabel: 'Связаться',
  },
} satisfies Record<Language, {
  location: string; story: string; focus: string; path: string;
  stages: [string, string][];
  tools: string; groups: [string, string, string, string];
  ctaTitle: string; ctaText: string; ctaLabel: string;
}>;

export const getAboutCopy = (language: Language) => copy[language];
