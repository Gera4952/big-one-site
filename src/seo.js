import { personalDataPages } from './personal-data.js';
/* Search pages: one page per direction of the price list, each with its own heading, title and
   description, so a query like «замена колодок Соколиная Гора» lands on the matching prices. */
import catalog from './data/services.json';
import { directionCopy } from './data/direction-copy.js';
import { serviceCatalog } from './data/service-catalog.js';

const categoryRoutes = {
  'modal-412249': ['shinomontazh', 'Шиномонтаж и балансировка'],
  'modal-412311': ['peretyazhka-salona', 'Перетяжка салона'],
  'modal-412318': ['remont-dvigatelya', 'Двигатель'],
  'modal-412319': ['otoplenie-i-ohlazhdenie', 'Отопление и охлаждение'],
  'modal-412320': ['vyhlopnaya-sistema', 'Выхлопная система'],
  'modal-412321': ['remont-podveski', 'Подвеска'],
  'modal-412323': ['rulevoe-upravlenie', 'Рулевое управление'],
  'modal-412324': ['remont-tormozov', 'Тормозная система'],
  'modal-412326': ['remont-transmissii', 'Трансмиссия'],
  'modal-413019': ['toplivnaya-sistema', 'Топливная система'],
  'modal-413086': ['avtoelektrika', 'Автоэлектрика'],
};

export const rowsOf = (category) => category.groups.flatMap(group => group.rows);
const amount = (price) => Number(String(price).replace(/\D/g, '')) || 0;
const catalogInfo = new Map(serviceCatalog.flatMap(section => section.services.map(item => [item.slug, item])));
function startingPrice(groups, quote) {
  const values = groups
    .filter(group => !quote?.group || group.name === quote.group)
    .flatMap(group => group.rows)
    .filter(row => !quote?.row || row.name === quote.row)
    .map(row => amount(row.price))
    .filter(Boolean);
  return values.length ? Math.min(...values) : 0;
}
/* "1 работа", "24 работы", "233 работы", "36 работ" */
export const works = (n) => { const a = n % 10, b = n % 100; return `${n} ${a === 1 && b !== 11 ? 'работа' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'работы' : 'работ'}`; };

const categoriesWithPages = catalog.categories.map(category => {
  const [slug, h1] = categoryRoutes[category.id];
  return { ...category, slug, h1 };
});

const individualServices = [
  ['modal-412248', 'tehnicheskoe-obsluzhivanie', 'Техническое обслуживание автомобиля'],
  ['modal-412250', 'diagnostika-avtomobilya', 'Диагностика автомобиля'],
  ['modal-412277', 'svarochnye-raboty', 'Сварка кузова'],
  ['body-paint', 'pokraska-avtomobilya', 'Покраска автомобиля'],
  ['modal-412276', 'shumoizolyatsiya', 'Шумоизоляция автомобиля'],
  ['modal-412278', 'antikor', 'Антикоррозийная обработка днища'],
  ['modal-412312', 'avtozvuk', 'Установка автозвука'],
  ['modal-423919', 'himchistka-salona', 'Химчистка салона'],
].map(([id, slug, h1]) => {
  const service = catalog.services.find(item => item.sourceId === id);
  const groups = service.groups.length ? service.groups : [{ name: '', rows: [{ name: service.name, price: service.price }] }];
  return { id, name: service.name, slug, h1, groups };
});

export const directions = [...categoriesWithPages, ...individualServices].map(direction => {
  const copy = directionCopy[direction.slug];
  const item = catalogInfo.get(direction.slug);
  // Resolve price references once for both the visible answers and FAQPage.
  const questions = copy.questions?.map(([question, answer]) => [
    question, answer.replace(/\{([^{}]+)\}/g, (_, name) => {
      const row = rowsOf(direction).find(row => row.name === name);
      if (!row?.price) throw new Error(`Missing FAQ price for ${direction.slug}: ${name}`);
      return row.price;
    }),
  ]);
  return {
    ...direction, ...copy, questions,
    catalogTitle: item.title || direction.h1,
    catalogDescription: item.description,
    searchAliases: item.searchAliases,
    from: startingPrice(direction.groups, item.quote),
    priceFor: item.quote?.label || item.quote?.row,
    path: `uslugi/${direction.slug}.html`,
  };
});
export const directionBySlug = (slug) => directions.find(direction => direction.slug === slug);
export const directionById = (id) => directions.find(direction => direction.id === id);

/* Which page a path is: home, the service catalog, or a direction page. */
export function pageOf(path = '/') {
  const match = path.match(/\/uslugi\/([a-z0-9-]+)\.html$/);
  if (match && directionBySlug(match[1])) return { type: 'direction', direction: directionBySlug(match[1]) };
  if (path.endsWith('/prices.html')) return { type: 'prices' };
  const document = Object.keys(personalDataPages).find(key => path.endsWith('/' + personalDataPages[key].path));
  return document ? { type: 'legal', document } : { type: 'home' };
}
