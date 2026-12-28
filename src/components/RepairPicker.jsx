import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, CaretDown, Check, Minus, Plus } from '@phosphor-icons/react';
import { TopicIcon } from './TopicIcon.jsx';
import { repairGuide } from '../data/repair-picker.js';
import { PartSelector, carParts } from './PartSelector.jsx';
import './repair-picker.css';

function Options({ choices, selected, choose, title, illustrated }) {
  return <div className={illustrated ? 'picker-topics' : 'picker-options'} role="group" aria-label={title}>
    {choices.map(choice => <button type="button" key={choice.label} aria-pressed={choice === selected} onClick={() => choose(choice)}>
      {illustrated && <TopicIcon name={choice.symbol} />}
      {choice.label}
      {illustrated && <Check size={14} aria-hidden="true" weight="bold" />}
    </button>)}
  </div>;
}

// A larger rim fills more of the tire. The diameter shown comes from the selected price group.
function Rim({ size }) {
  const n = Number(size.slice(1));
  return <svg viewBox="-100 -100 200 200" className="picker-wheel" aria-hidden="true">
    <defs>
      <linearGradient id="alloy" x1="0" y1="0" x2=".8" y2="1">
        <stop stopColor="#faf8ef"/><stop offset=".35" stopColor="#989b97"/><stop offset=".68" stopColor="#595d5b"/><stop offset="1" stopColor="#c9c9c1"/>
      </linearGradient>
      <radialGradient id="tire">
        <stop offset=".6" stopColor="#0c0d0b"/><stop offset=".86" stopColor="#30322e"/><stop offset=".97" stopColor="#141514"/>
      </radialGradient>
    </defs>
    <circle r="97" fill="url(#tire)" stroke="#555851" strokeWidth="2" />
    <circle r="92" fill="none" stroke="#565854" strokeDasharray="3 3" strokeWidth="6" />
    <circle r="84" fill="none" stroke="#444740" />
    <g className="alloy" style={{ transform: `rotate(${(n - 16) * 23}deg) scale(${n / 20})` }}>
      <circle r="72" fill="#151613" stroke="url(#alloy)" strokeWidth="5" />
      <circle r="57" fill="#41433e" stroke="#272a27" strokeWidth="4" />
      <circle r="48" fill="none" stroke="#151713" strokeDasharray="3 7" strokeWidth="4" />
      <path d="M-59 -28Q-72 0 -58 29L-44 23Q-34 0 -44 -24Z" fill="#ea4734" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} fill="url(#alloy)" stroke="#d5d6cf" strokeWidth="1.5"
        d="M-6 -17L-12 -69L-5 -70L2 -31L7 -69L12 -68L6 -17Z" transform={`rotate(${i * 36})`} />)}
      <circle r="21" fill="#242722" stroke="url(#alloy)" strokeWidth="4" />
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cy="-14" r="2.8" fill="#aaa" transform={`rotate(${i * 72})`} />)}
      <circle r="7" fill="#d34232" />
    </g>
  </svg>;
}

function TireControl({ sizes, index, select }) {
  const last = sizes.length - 1;
  const label = sizes[index].label;
  return <div className="wheel-control">
    <Rim size={label} />
    <div>
      <div className="wheel-value">
        <button type="button" aria-label="Уменьшить диаметр" disabled={!index} onClick={() => select(index - 1)}><Minus /></button>
        <strong>{label}</strong>
        <button type="button" aria-label="Увеличить диаметр" disabled={index === last} onClick={() => select(index + 1)}><Plus /></button>
      </div>
      <input type="range" min={0} max={last} step={1} value={index} aria-label="Диаметр диска" aria-valuetext={label}
        style={{ '--fill': `${index / last * 100}%` }} onChange={event => select(event.target.valueAsNumber)} />
      <div className="wheel-scale" aria-hidden="true"><span>{sizes[0].label}</span><span>{sizes[last].label}</span></div>
    </div>
  </div>;
}

function vehicleOptions(choices) {
  return choices.map(choice => ({
    ...carParts[choice.symbol], ...choice,
    // Leave room between the sill and the jacking point on small screens.
    ...(choice.symbol === 'sill' ? { x: 325 } : {}),
  }));
}

function ElectricalPicker({ guide, onSelect }) {
  const { choices } = guide;
  const [selected, select] = useState(choices[0].symptoms[0]);
  const active = choices.find(group => group.symptoms.includes(selected));
  const { label, hint, example } = selected;
  useEffect(() => {
    function fromCatalog() {
      if (!location.hash.startsWith('#symptom-')) return;
      const match = choices.flatMap(group => group.symptoms).find(item => `#symptom-${item.id}` === location.hash);
      if (match) {
        select(match);
        document.getElementById('podbor')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    fromCatalog();
    window.addEventListener('hashchange', fromCatalog);
    return () => window.removeEventListener('hashchange', fromCatalog);
  }, [choices]);

  return <div className="electrical-panel">
    <div className="electrical-groups" role="group" aria-label="Где возникла проблема">
      {choices.map(group => <button type="button" key={group.label} aria-pressed={group === active}
        onClick={() => { if (group !== active) select(group.symptoms[0]); }}>
        <TopicIcon name={group.symbol} />{group.label}
      </button>)}
    </div>
    <div className="picker-panel">
      {choices.map(group => <div key={group.label} className="electrical-options" role="group" aria-label={group.label} hidden={group !== active}>
        {group.symptoms.map(item => <button type="button" key={item.id} aria-pressed={item === selected}
          onClick={() => select(item)}>
          <span>{item.label}</span><Check weight="bold" aria-hidden="true" size={17} />
        </button>)}
      </div>)}
      <div className="picker-output">
        <div key={selected.id} aria-live="polite" aria-atomic="true">
          <h3>Что проверим</h3>
          <p className="picker-hint">{hint}</p>
          <small>Пример цены, если работа понадобится</small>
          <button type="button" className="picker-quote" onClick={() => onSelect(`Автоэлектрика — ${label} — ${example.caption}`, true, true)}>
            <span>{example.caption}</span><strong>{example.price}</strong><ArrowUpRight aria-hidden="true" size={17} />
          </button>
        </div>
        <button className="button primary" type="button" onClick={() => onSelect(`Автоэлектрика — ${label}`, true, true)}>
          Спросить автоэлектрика<ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>;
}

export function RepairPicker({ direction, onSelect, priceList }) {
  const [guide] = useState(() => repairGuide(direction));
  const [choices] = useState(() => guide?.mode === 'vehicle' ? vehicleOptions(guide.choices) : guide?.choices);
  const [choice, setChoice] = useState(choices?.[0]);
  const [size, setSize] = useState('R16');
  const [part, setPart] = useState('');
  if (!guide) return null;
  const { mode, title } = guide;
  const tire = mode === 'tires', trim = mode === 'trim';
  const index = tire ? choice.sizes.findIndex(item => item.label === size) : 0;
  const selected = tire ? choice.sizes[Math.max(0, index)] : choice;
  const upholstery = trim && (choice.works.find(row => row.name === part) || choice.works[0]);
  const results = trim ? [upholstery] : selected.works;
  const detail = tire ? `${choice.label} · ${selected.label}` : choice.label;
  const hint = index < 0 ? `Для этой категории в прайсе нет ${size}. Показаны цены на ${selected.label}.`
    : tire ? 'Ищите размер на шине после буквы R. Для внедорожника или микроавтобуса выберите «Кроссовер / SUV».'
    : trim ? 'Если сомневаетесь в классе машины, укажите мастеру модель и год выпуска.'
    : choice.hint;
  function ask(row) {
    const work = tire || trim ? row.caption : row.name;
    const service = [direction.name, detail, guide.scope ? null : work].filter(Boolean).join(' — ');
    onSelect(service, true, true);
  }
  return <section id="podbor" className={`repair-picker mode-${mode}`} aria-labelledby="picker-title">
    <div className="picker-heading">
      <h2 id="picker-title">{title}</h2>
      <a href="#direction-prices" onClick={() => { if (priceList.current) priceList.current.open = true; }}>
        Весь прайс<ArrowDown size={16} aria-hidden="true" />
      </a>
    </div>
    {mode === 'electrical' ? <ElectricalPicker guide={guide} onSelect={onSelect} /> : <div className="picker-panel">
      <div className="picker-input">
        {mode === 'vehicle'
          ? <PartSelector areas={choices} area={choice} pick={setChoice} label={title} />
          : <Options choices={choices} selected={choice} choose={setChoice} illustrated={mode === 'topics'}
              title={tire ? 'Тип автомобиля' : trim ? 'Класс автомобиля' : title} />}
        {tire && <TireControl sizes={choice.sizes} index={Math.max(0, index)} select={i => setSize(choice.sizes[i].label)} />}
        {trim && <label className="trim-part">Деталь салона
          <select value={upholstery.name} onChange={event => setPart(event.target.value)}>
            {choice.works.map(row => <option key={row.name} value={row.name}>{row.part}</option>)}
          </select><CaretDown size={18} aria-hidden="true" />
        </label>}
      </div>
      <div className="picker-output" aria-live="polite" aria-atomic="true">
        <div key={detail + (upholstery?.name || '')}>
          <p className="picker-hint">{hint}</p>
          <div className="picker-quotes">
            {results.map(row => <button type="button" key={row.caption} className="picker-quote"
              onClick={() => ask(row)} aria-label={`${detail}. ${row.caption}, ${row.price}. Уточнить у мастера`}>
              <span>{row.caption}</span><strong>{row.price}</strong><ArrowUpRight aria-hidden="true" size={17} />
            </button>)}
          </div>
        </div>
        <small>Нажмите на цену, чтобы задать вопрос мастеру.</small>
      </div>
    </div>}
  </section>;
}
