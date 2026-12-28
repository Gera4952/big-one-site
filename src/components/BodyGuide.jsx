import { useState } from 'react';
import { ArrowUpRight, Camera } from '@phosphor-icons/react';
import { directionBySlug } from '../seo.js';
import { workId } from '../catalog-search.js';
import './body-guide.css';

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
    id: 'sill', label: 'Порог', topic: 'ремонт порога', x: 232, y: 183,
    path: 'M202 174L486 174L483 190H204Z',
    tip: 'Снимите порог от колеса до колеса и ржавчину крупно. Если просело место под домкрат, покажите его отдельно.',
    works: [
      example(weld, 'Сварка небольшого участка порога', 'Сварка небольшого участка'),
      example(weld, 'Замена одного наружного порога', 'Замена наружного порога'),
    ],
  },
  {
    id: 'arch', label: 'Задняя арка', topic: 'ремонт задней арки', x: 549, y: 99,
    path: 'M475 177C469 71 622 65 619 177L603 181C613 90 482 87 488 180Z',
    tip: 'Покажите всю арку сбоку и кромку под углом. Если краска вздулась у порога, добавьте фото стыка.',
    works: [
      example(paint, 'Удаление ржавчины и подкраска арки до 5 см', 'Зачистка и подкраска до 5 см'),
      example(weld, 'Переварка участка арки длиной 10–20 см', 'Переварка участка 10–20 см'),
    ],
  },
  {
    id: 'floor', label: 'Днище', topic: 'ремонт днища', x: 423, y: 206,
    path: 'M211 195H479L462 206H230Z',
    tip: 'Если есть снимки с подъёмника, пришлите общий вид пола и повреждение крупно. Без снимков обсудим осмотр в сервисе.',
    works: [
      example(weld, 'Сварка участка днища до 20 × 20 см', 'Сварка участка до 20 × 20 см'),
      example(weld, 'Переварка пола целиком', 'Переварка пола целиком'),
    ],
  },
  {
    id: 'bumper', label: 'Бампер', topic: 'покраску бампера', x: 42, y: 157,
    path: 'M19 139L84 138L78 185L23 181L15 170Z',
    tip: 'Снимите бампер целиком и повреждение сбоку. Так лучше видно глубину царапины и зазор у крыла.',
    works: [example(paint, 'Локальная покраска бампера', 'Локальная покраска бампера')],
  },
  {
    id: 'door', label: 'Дверь', topic: 'покраску двери', x: 309, y: 125,
    path: 'M222 94L365 86L368 169L224 170Q211 139 222 94Z',
    tip: 'Сфотографируйте дверь целиком при дневном свете. На втором снимке покажите повреждение и ближайший край двери.',
    works: [example(paint, 'Покраска двери или крыла целиком, за деталь', 'Покраска одной двери целиком')],
  },
  {
    id: 'wing', label: 'Крыло', topic: 'покраску крыла', x: 147, y: 102,
    path: 'M85 138L77 109L219 94Q208 131 219 170H202C202 104 117 83 85 138Z',
    tip: 'Снимите крыло вместе с соседней дверью и бампером. Покажите крупно царапину или вмятину и ближайший стык.',
    works: [example(paint, 'Покраска двери или крыла целиком, за деталь', 'Покраска одного крыла целиком')],
  },
];

function Wheel({ x }) {
  return <g transform={`translate(${x} 170)`}>
    <circle r="54" fill="#141513" stroke="#74766f" strokeWidth="2" />
    <circle r="48" stroke="#383b38" />
    <circle r="37" stroke="#b7b8b0" strokeWidth="2.5" fill="#282b2a" />
    <circle r="32" stroke="#525652" />
    <circle r="22" stroke="#444844" strokeWidth="5" />
    {Array.from({ length: 10 }, (_, i) =>
      <path key={i} d="M-3 -8L-1 -35L4 -35L1 -9Z" transform={`rotate(${i * 36})`} fill="#737771" stroke="#a5aaa2" strokeWidth=".7" />)}
    <circle r="10" stroke="#9a9d96" fill="#252725" />
    <circle r="5" stroke="#747770" />
  </g>;
}

// Original, side-on body diagram. The buttons below map the 700 × 246 drawing onto any screen.
function BodyDrawing({ area, preview, controls }) {
  return <div className="car-figure">
    <svg viewBox="0 0 700 246" aria-hidden="true" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id="enamel" x1="0" y1="0" x2=".07" y2="1">
          <stop stopColor="#555855" /><stop offset=".34" stopColor="#363936" />
          <stop offset=".51" stopColor="#565956" /><stop offset=".60" stopColor="#393c3a" />
          <stop offset=".88" stopColor="#232524" /><stop offset="1" stopColor="#40433e" />
        </linearGradient>
        <linearGradient id="glass" x2=".35" y2="1"><stop stopColor="#424b4c"/><stop offset="1" stopColor="#161917"/></linearGradient>
        <radialGradient id="ground"><stop stopOpacity=".7"/><stop offset="1" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse fill="url(#ground)" cx="350" cy="219" rx="335" ry="14" />
      <path d="M30 225H667" stroke="#c9c7bc" opacity=".22" />
      <path stroke="#c5c6be" strokeWidth="2.2" fill="url(#enamel)" d="M16 170L19 139L32 122Q46 108 83 102L194 86C234 66 277 33 318 28Q397 18 465 30Q497 35 585 74L650 81L667 85L665 126L677 139L671 166L650 178L606 183C620 86 475 85 485 190H202C210 87 69 88 80 185L23 181Z"/>
      <path d="M202 86Q284 36 320 34Q397 26 457 35Q499 43 562 75L475 81Z" fill="url(#glass)" stroke="#a0a39b" strokeWidth="1.6" />
      <path d="M370 34L365 84M468 40L492 80" stroke="#252826" strokeWidth="10" />
      <path d="M210 91L476 85L573 79M215 95Q206 135 220 173L463 172L494 114L487 85M365 87L368 172M30 136L95 135M605 130L666 124" stroke="#181a19" strokeWidth="1.7" />
      <path d="M82 112L197 100L535 88L626 93M223 164L454 163L475 149M208 181H479" stroke="#b3b7ae" strokeWidth="1.2" opacity=".72" />
      <path d="M72 173C63 84 207 75 210 166M475 165C487 76 612 78 613 169" stroke="#93998e" strokeWidth="1.8" />
      <path d="M29 126L86 115L76 126L25 132ZM27 154L64 153L55 168L21 167Z" fill="#191c1b" stroke="#9e9f98"/>
      <path d="M32 124L80 117" stroke="#f5f3e9" strokeWidth="3.5"/>
      <path d="M612 96L666 95L665 111L644 110Z" fill="#8c382f" stroke="#b76656"/>
      <path d="M626 99L662 99" stroke="#fa9886" strokeWidth="2.5"/>
      <path d="M221 87L238 76L259 80L261 89L247 93L220 93Z" fill="#383936" stroke="#aeafa8"/>
      <path d="M331 104L348 103M450 101L466 100" stroke="#181917" strokeWidth="6"/>
      <path d="M331 103L348 102M450 100L466 99" stroke="#afb1a8" strokeWidth="2"/>
      <Wheel x={141} /><Wheel x={545} />
      {areas.map(zone => <path key={zone.id} d={zone.path} className={zone === area ? 'panel selected' : zone === preview ? 'panel preview' : 'panel'}/>)}
    </svg>
    {areas.map(zone => <button key={zone.id} type="button" className="part-point" aria-label={zone.label}
      title={zone.label} {...controls(zone)}
      style={{ left: `${zone.x / 7}%`, top: `${zone.y / 2.46}%` }} />)}
  </div>;
}

export function BodyGuide({ Messengers }) {
  const [area, pick] = useState(areas[0]);
  const [preview, setPreview] = useState(null);
  const controls = zone => ({
    'aria-pressed': area === zone,
    'data-preview': preview === zone || undefined,
    onPointerEnter: event => { if (event.pointerType === 'mouse') setPreview(zone); },
    onPointerLeave: () => setPreview(null),
    onFocus: event => { if (event.currentTarget.matches(':focus-visible')) setPreview(zone); },
    onBlur: () => setPreview(null),
    onClick: () => pick(zone),
  });
  return <section className="body-guide section" id="photo-estimate" aria-labelledby="guide-heading">
    <div className="wrap guide-layout">
      <div>
        <h2 id="guide-heading">Сварочные работы</h2>
        <p>Выберите деталь, чтобы увидеть цены на сварку или покраску.</p>
        <BodyDrawing area={area} preview={preview} controls={controls} />
        <div className="part-options" role="group" aria-label="Деталь кузова">
          {areas.map(zone => <button type="button" key={zone.id} {...controls(zone)}>{zone.label}</button>)}
        </div>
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
