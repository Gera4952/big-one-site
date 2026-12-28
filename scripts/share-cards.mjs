// Data for the JPEG covers and their text alternatives. Service photos follow the catalog.
import { directionCopy } from '../src/data/direction-copy.js';

export const cards = {
  index: { heading: 'Ремонт и ТО\nавтомобилей', file: 'hero-1254.jpg', alt: 'Мастер Big One Garage работает под капотом автомобиля' },
  prices: { heading: 'Услуги\nи цены', file: 'workshop-1280.jpg', alt: 'Рабочие места и автомобили в мастерской Big One Garage' },
  privacy: { heading: 'Политика\nконфиденциальности', file: 'entrance-960.jpg', alt: 'Въезд в автосервис Big One Garage' },
  'personal-data-consent': { heading: 'Согласие на\nобработку данных', file: 'workshop-1280.jpg', alt: 'Мастерская и оборудование Big One Garage' },
  404: { heading: 'Страница\nне найдена', file: 'entrance-960.jpg', alt: 'Фасад мастерской Big One Garage' },
};

const services = {
  'tehnicheskoe-obsluzhivanie': ['Техническое\nобслуживание', 'Заливка моторного масла через воронку'],
  'diagnostika-avtomobilya': ['Диагностика\nавтомобиля'],
  shinomontazh: ['Шиномонтаж\nи балансировка'],
  'svarochnye-raboty': ['Сварка\nкузова'],
  'pokraska-avtomobilya': ['Покраска\nавтомобиля'],
  'remont-dvigatelya': ['Ремонт\nдвигателя'],
  'remont-podveski': ['Ремонт\nподвески'],
  'remont-tormozov': ['Тормозная\nсистема', 'Тормозной диск и суппорт автомобиля'],
  'remont-transmissii': ['Ремонт\nтрансмиссии'],
  'rulevoe-upravlenie': ['Рулевое\nуправление'],
  'toplivnaya-sistema': ['Топливная\nсистема'],
  'otoplenie-i-ohlazhdenie': ['Отопление\nи охлаждение'],
  'vyhlopnaya-sistema': ['Выхлопная\nсистема'],
  avtoelektrika: ['Автоэлектрика'],
  antikor: ['Антикор\nднища'],
  'peretyazhka-salona': ['Перетяжка\nсалона', 'Передние сиденья автомобиля с кожаной обивкой'],
  shumoizolyatsiya: ['Шумоизоляция\nдверей', 'Листы материалов для шумоизоляции автомобиля'],
  avtozvuk: ['Установка\nавтозвука', 'Динамик автомобильной акустической системы'],
  'himchistka-salona': ['Химчистка\nсалона', 'Чистая обивка заднего ряда сидений автомобиля'],
};

for (const [slug, [heading, alt]] of Object.entries(services)) {
  const { photo, image } = directionCopy[slug];
  cards[slug] = { heading, file: photo?.file || `service-${image}.webp`, alt: photo?.alt || alt };
}
