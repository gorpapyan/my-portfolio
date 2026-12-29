export const checkoutProofCopy = {
  en: {
    alt: 'The retry returns order 42 twice. Two stored orders, 42 and 43, make the SQL check fail even though the API check passes.',
    caption: 'Seeded duplicate write in the QA Lab browser simulation. No live API or database data.',
  },
  am: {
    alt: 'Երկու պատասխաններում էլ պատվերի համարը 42 է։ Պահվել է երկու պատվեր՝ 42 և 43, ուստի SQL ստուգումը ձախողվում է, իսկ API ստուգումն անցնում է։',
    caption: 'Կրկնակի գրառում QA լաբորատորիայի դիտարկչային մոդելավորման մեջ։ Իրական API-ի կամ տվյալների բազայի տվյալներ չեն օգտագործվել։',
  },
  ru: {
    alt: 'Оба ответа содержат заказ №42. В хранилище два заказа, №42 и №43: проверка SQL не проходит, хотя проверка API проходит.',
    caption: 'Двойная запись, заданная в браузерной симуляции QA Lab. Данные живого API и базы не используются.',
  },
} as const;
