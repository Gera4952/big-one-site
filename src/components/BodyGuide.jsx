import { useState } from 'react';
import { ArrowUpRight, Camera } from '@phosphor-icons/react';
import { directionBySlug } from '../seo.js';
import { workId } from '../catalog-search.js';
import { carParts, PartSelector } from './PartSelector.jsx';

const weld = directionBySlug('svarochnye-raboty');
const paint = directionBySlug('pokraska-avtomobilya');

// Link each example to the same row as the catalog search. Prices only live in the price list.
function example(service, work, label) {
  const group = service.groups.findIndex(item => item.rows.some(row => row.name === work));
  if (group < 0) throw new Error(`Missing photo guide price: ${work}`);
  const rows = service.groups[group].rows;
  const index = rows.findIndex(row => row.name === work);
  return { label, price: rows[index].price, href: `${import.meta.env.BASE_URL}${service.path}#${workId(group, index)}` };
}

const areas = [
  {
    ...carParts.sill, topic: 'ремонт порога',
    tip: 'Снимите порог от колеса до колеса и ржавчину крупно. Если просело место под домкрат, покажите его отдельно.',
    works: [
      example(weld, 'Сварка небольшого участка порога', 'Сварка небольшого участка'),
      example(weld, 'Замена одного наружного порога', 'Замена наружного порога'),
    ],
  },
  {
    ...carParts.arch, topic: 'ремонт задней арки',
    tip: 'Покажите всю арку сбоку и кромку под углом. Если краска вздулась у порога, добавьте фото стыка.',
    works: [
      example(paint, 'Удаление ржавчины и подкраска арки до 5 см', 'Зачистка и подкраска до 5 см'),
      example(weld, 'Переварка участка арки длиной 10–20 см', 'Переварка участка 10–20 см'),
    ],
  },
  {
    ...carParts.floor, topic: 'ремонт днища',
    tip: 'Если есть снимки с подъёмника, пришлите общий вид пола и повреждение крупно. Без снимков обсудим осмотр в сервисе.',
    works: [
      example(weld, 'Сварка участка днища до 20 × 20 см', 'Сварка участка до 20 × 20 см'),
      example(weld, 'Переварка пола целиком', 'Переварка пола целиком'),
    ],
  },
  {
    ...carParts.bumper, topic: 'покраску бампера',
    tip: 'Снимите бампер целиком и повреждение сбоку. Так лучше видно глубину царапины и зазор у крыла.',
    works: [example(paint, 'Локальная покраска бампера', 'Локальная покраска бампера')],
  },
  {
    ...carParts.door, topic: 'покраску двери',
    tip: 'Сфотографируйте дверь целиком при дневном свете. На втором снимке покажите повреждение и ближайший край двери.',
    works: [example(paint, 'Покраска двери или крыла целиком, за деталь', 'Покраска одной двери целиком')],
  },
  {
    ...carParts.wing, topic: 'покраску крыла',
    tip: 'Снимите крыло вместе с соседней дверью и бампером. Покажите крупно царапину или вмятину и ближайший стык.',
    works: [example(paint, 'Покраска двери или крыла целиком, за деталь', 'Покраска одного крыла целиком')],
  },
];

export function BodyGuide({ Messengers }) {
  const [area, pick] = useState(areas[0]);
  return <section className="body-guide section" id="photo-estimate" aria-labelledby="guide-heading">
    <div className="wrap guide-layout">
      <div>
        <h2 id="guide-heading">Сварочные работы</h2>
        <p>Выберите деталь, чтобы увидеть цены на сварку или покраску.</p>
        <PartSelector areas={areas} area={area} pick={pick} label="Деталь кузова" />
      </div>
      <div className="guide-result">
        <div aria-live="polite" aria-atomic="true">
          <div className="guide-copy" key={area.id}>
            <h3>{area.label}</h3>
            {area.works.map(work => <a className="guide-work" key={work.href} href={work.href}>
              <span>{work.label}</span><strong>{work.price}</strong><ArrowUpRight size={16} aria-hidden="true" />
            </a>)}
            <p><Camera size={21} aria-hidden="true" />{area.tip}</p>
          </div>
        </div>
        <p>В чате приложите фото, укажите модель и год выпуска. Точную цену согласуем после осмотра.</p>
        <Messengers draft={`Здравствуйте! Хочу узнать стоимость работ по фото. Интересует ${area.topic}.`} />
      </div>
    </div>
  </section>;
}
