export const serviceCatalog = [
  {
    id: 'maintenance',
    title: 'ТО и диагностика',
    services: [
      { slug: 'tehnicheskoe-obsluzhivanie', title: 'Техническое обслуживание', description: 'Замена масла и фильтров, проверки по пробегу.', searchAliases: 'ТО моторное моторного двигателе', quote: { label: 'Базовое ТО' } },
      { slug: 'diagnostika-avtomobilya', title: 'Диагностика автомобиля', description: 'Поиск причины стука, вибрации или ошибки на панели.' },
      {
        slug: 'shinomontazh', title: 'Шиномонтаж и балансировка', description: 'Сезонная замена шин и ремонт проколов.',
        quote: { group: 'Шиномонтаж (комплекс 4 колеса балансировка) - Легковые автомобили:', label: 'Комплекс на 4 колеса для легковых' },
      },
    ],
  },
  {
    id: 'repair',
    title: 'Ремонт автомобиля',
    navTitle: 'Ремонт',
    services: [
      { slug: 'remont-podveski', searchAliases: 'ремонт подвески', description: 'Амортизаторы, рычаги, сайлентблоки и ступицы.', quote: { row: 'Диагностика подвески' } },
      { slug: 'remont-tormozov', searchAliases: 'ремонт тормозов ремонт тормозной системы', description: 'Колодки, диски, суппорты и тормозная жидкость.', quote: { row: 'Диагностика тормозной системы', label: 'Проверка тормозной системы' } },
      { slug: 'remont-dvigatelya', searchAliases: 'ремонт двигателя', description: 'Ремень и цепь ГРМ, течи масла, замер компрессии.', quote: { row: 'Осмотр двигателя' } },
      { slug: 'avtoelektrika', description: 'Проверка запуска и зарядки, ремонт проводки, стартера и света.', searchAliases: 'автоэлектрик диагностика электрики автоэлектрики аккумулятор акб генератор предохранитель фары дворники', quote: { row: 'Ремонт электропроводки' } },
      { slug: 'rulevoe-upravlenie', searchAliases: 'ремонт рулевого управления', description: 'Рулевая рейка, тяги, наконечники и гидроусилитель.', quote: { row: 'Наконечник рулевой - замена', label: 'Замена рулевого наконечника' } },
      { slug: 'remont-transmissii', searchAliases: 'ремонт трансмиссии', description: 'Коробка передач, сцепление и приводы.', quote: { row: 'Осмотр трансмиссии' } },
      { slug: 'otoplenie-i-ohlazhdenie', searchAliases: 'ремонт отопления и охлаждения', description: 'Печка, радиаторы, термостат, помпа и утечки антифриза.', quote: { row: 'Осмотр системы охлаждения' } },
      { slug: 'vyhlopnaya-sistema', searchAliases: 'ремонт выхлопной системы', description: 'Глушитель, резонатор, гофра и крепления выхлопа.', quote: { row: 'Хомут глушителя - замена', label: 'Замена хомута глушителя' } },
      { slug: 'toplivnaya-sistema', searchAliases: 'ремонт топливной системы', description: 'Проверка подачи топлива, датчики и промывка бака.', quote: { row: 'Осмотр топливной системы' } },
    ],
  },
  {
    id: 'body-interior',
    title: 'Кузов и салон',
    services: [
      { slug: 'svarochnye-raboty', title: 'Сварка кузова', description: 'Пороги, поддомкратники, днище и колёсные арки.', searchAliases: 'кузовная сварка кузовной ремонт переварка авто автомобиля заварить порог ржавчина коррозия подрамник', quote: { row: 'Сварка небольшого участка порога', label: 'Небольшой участок порога' } },
      { slug: 'pokraska-avtomobilya', title: 'Покраска автомобиля', description: 'Локальная покраска, отдельные детали или весь кузов.', searchAliases: 'малярные работы покрасочные работы кузовной ремонт покрасить авто окраска бампер дверь крыло полная покраска кузова царапина притёртость', quote: { row: 'Локальная покраска бампера' } },
      { slug: 'antikor', title: 'Антикор днища', description: 'Защита днища от коррозии после осмотра металла.' },
      { slug: 'peretyazhka-salona', description: 'Сиденья, руль, потолок и дверные вставки.', quote: { row: 'Перетяжка руля' } },
      { slug: 'shumoizolyatsiya', description: 'Шумоизоляция четырёх дверей, проверка обшивки и креплений.', quote: { label: 'Шумоизоляция четырёх дверей' } },
      { slug: 'avtozvuk', description: 'Установка магнитол, динамиков и усилителей.' },
      { slug: 'himchistka-salona', description: 'Чистка обивки и поверхностей салона.' },
    ],
  },
];

// Symptom shortcuts point to a first check, not to a diagnosis.
export const symptomRoutes = [
  { slug: 'remont-podveski', label: 'Стучит на кочках', icon: 'RoadHorizon', next: 'Диагностика подвески', pattern: /(?:стук|стуч)[а-я]*.*(?:кочк|неровност|подвеск|спереди|сзади)/u },
  { slug: 'diagnostika-avtomobilya', label: 'Горит Check Engine', icon: 'Engine', next: 'Диагностика автомобиля', pattern: /check\s*engine|горит\s+чек|загорелся\s+чек/u },
  { slug: 'remont-tormozov', label: 'Скрежет при торможении', icon: 'Disc', next: 'Проверка тормозной системы', pattern: /(?:скрежет|скрип|вибраци|бь[её]т).*тормож/u },
  { slug: 'avtoelektrika', label: 'Не заводится', icon: 'CarBattery', next: 'Проверка запуска и питания', pattern: /не\s+(?:заводи[тл]ся|запускается|крутит\s+стартер)|стартер\s+не\s+крутит/u },
];
