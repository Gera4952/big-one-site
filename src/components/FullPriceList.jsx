import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Camera, CarProfile, CaretDown, MapPin, MagnifyingGlass, PaintBucket, Phone, X } from '@phosphor-icons/react';
import { directionBySlug, rowsOf, works } from '../seo.js';
import { serviceCatalog, symptomRoutes } from '../data/service-catalog.js';
import { matchingService, normalize, queryTerms, matchesTerms, workId } from '../catalog-search.js';
import { RepairPicker } from './RepairPicker.jsx';
import { electricalMatch } from '../data/repair-picker.js';
import '../price-page.css';

const BASE = import.meta.env.BASE_URL;
const catalogSections = serviceCatalog.map(({ id, title, navTitle, services }) => ({
  id, title, navTitle, services: services.map(item => directionBySlug(item.slug)),
}));

const workName = name => name.replace(/\s+[-–]\s+/g, ' — ');
const exampleCount = 3;

function StartingPrice({ direction }) {
  return <p className="service-starting-price">
    <strong>{direction.from ? `от ${direction.from.toLocaleString('ru-RU')} ₽` : 'После осмотра'}</strong>
    {direction.priceFor && <> <span>{direction.priceFor}</span></>}
  </p>;
}

export function CatalogThumbnail({ direction, loading = 'lazy' }) {
  const file = direction.photo?.thumb || direction.photo?.file || (direction.image && `service-${direction.image}.webp`);
  if (file) return <img src={`${BASE}assets/${file}`} width={96} height={72} alt="" loading={loading} decoding="async" />;
  const Icon = direction.slug === 'pokraska-avtomobilya' ? PaintBucket : CarProfile;
  return <span className="catalog-symbol" aria-hidden="true"><Icon size={34} weight="light" /></span>;
}

function DirectionPriceList({ direction, onSelect, priceList }) {
  const [query, setQuery] = useState('');
  const input = useRef(null);
  const terms = queryTerms(query);
  const groups = direction.groups.map((group, groupIndex) => ({
    ...group,
    groupIndex,
    rows: group.rows.map((row, rowIndex) => ({ ...row, id: workId(groupIndex, rowIndex) }))
      .filter(row => matchesTerms(`${group.name} ${row.name}`, terms)),
  })).filter(group => group.rows.length);
  const total = rowsOf(direction).length;
  const count = groups.reduce((sum, group) => sum + group.rows.length, 0);

  const list = <div className="price-groups">{groups.map(group => {
    const groupName = group.name.replace(/:\s*$/, '');
    return <div className="price-group" id={group.anchor} key={group.groupIndex}>
      {groupName && <h3>{groupName}</h3>}
      {group.description && <p>{group.description}</p>}
      <div className="price-table">{group.rows.map(row => {
        const name = workName(row.name);
        const work = [...new Set([direction.name, group.anchor ? '' : groupName, name].filter(Boolean))].join(' — ');
        return <button type="button" key={row.id} className="price-work" id={row.id}
          onClick={() => onSelect(work, Boolean(direction.photoGuide), true)} aria-label={`${name}: ${row.price}. Уточнить цену`}>
          <span>{name}</span><strong>{row.price}</strong><ArrowUpRight size={15} aria-hidden="true" />
        </button>;
      })}</div>
    </div>;
  })}</div>;

  if (total <= 12) return list;
  return <details className="price-expander" ref={priceList} open>
    <summary>Прайс · {works(total)}<CaretDown size={17} aria-hidden="true" /></summary>
    <div className="price-search" role="search">
      <MagnifyingGlass size={20} aria-hidden="true" />
      <label className="sr-only" htmlFor="direction-search">Поиск по этому прайсу</label>
      <input id="direction-search" ref={input} type="search" name="work" autoComplete="off" placeholder={direction.path.endsWith('/shinomontazh.html') ? 'Например, R16…' : 'Найти работу…'} value={query}
        onChange={event => setQuery(event.target.value)} />
      {query && <button className="icon-button" type="button" aria-label="Очистить поиск по прайсу"
        onClick={() => { setQuery(''); input.current?.focus(); }}><X size={18} /></button>}
    </div>
    {terms.length > 0 && <p className="price-count" role="status">{count ? `Найдено: ${works(count)}` : 'Работ по этому запросу нет'}</p>}
    {count > 0 && list}
  </details>;
}

export function ServiceCatalog({ onSelect }) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    const initialQuery = new URLSearchParams(location.search).get('q');
    if (initialQuery) setQuery(initialQuery);
  }, []);
  const searchInput = useRef(null);

  function changeQuery(value) {
    setQuery(value);
    const url = new URL(location.href);
    if (value.trim()) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }

  const terms = queryTerms(query);
  const normalized = normalize(query);
  const symptom = electricalMatch(normalized) || symptomRoutes.find(({ pattern }) => pattern.test(normalized));
  const sections = catalogSections.map(section => ({
    ...section, services: section.services.map(direction => symptom
      ? direction.slug === symptom.slug ? { direction, symptom } : null
      : matchingService(direction, terms)).filter(Boolean),
  })).filter(section => section.services.length > 0);
  const count = sections.reduce((total, section) => total + section.services.length, 0);

  return <section className="price-page service-catalog wrap" id="prices">
    <nav className="breadcrumbs" aria-label="Хлебные крошки"><a href={BASE}>Главная</a><span aria-hidden="true">/</span><span aria-current="page">Все услуги</span></nav>
    <h1>Все услуги и цены</h1>
    <div className="price-tools">
      <div className="price-search" role="search"><MagnifyingGlass size={20} aria-hidden="true" /><label className="sr-only" htmlFor="catalog-search">Поиск по услугам и работам</label>
        <input id="catalog-search" type="search" name="q" autoComplete="off" ref={searchInput} value={query} onChange={event => changeQuery(event.target.value)} placeholder="Пороги, стук на кочках…" />
        {query && <button type="button" className="icon-button" onClick={() => { changeQuery(''); searchInput.current?.focus(); }} aria-label="Очистить поиск"><X size={18} /></button>}
      </div>
    </div>
    {terms.length > 0
      ? <p className="price-count" role="status">{symptom ? 'С какой проверки начать' : count > 0 ? `Найдено услуг: ${count}` : 'По этому запросу услуг не нашли'}</p>
      : <nav className="catalog-index" aria-label="Разделы каталога">{catalogSections.map(section => <a key={section.id} href={`#${section.id}`}>{section.navTitle || section.title}</a>)}</nav>}
    {sections.map(section => <section className="catalog-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
      <h2 id={`${section.id}-title`}>{section.title}</h2>
      <ul className="catalog-grid" role="list">
        {section.services.map(({ direction, matches, symptom: suggestion }) => {
          const url = BASE + direction.path;
          if (matches) return <li className="catalog-result" key={direction.id} id={direction.id}>
            <div className="catalog-result-heading">
              <CatalogThumbnail direction={direction} />
              <h3>{direction.catalogTitle}</h3>
            </div>
            <ul className="catalog-works">
              {matches.slice(0, exampleCount).map(work => <li key={work.anchor}>
                <a href={`${url}#${work.anchor}`}>
                  <span>{workName(work.name)}{work.group && <small>{work.group}</small>}</span>
                  <strong>{work.price}</strong><ArrowRight size={16} aria-hidden="true" />
                </a>
              </li>)}
            </ul>
            <a className="text-link catalog-full-price" href={`${url}#direction-prices`}>Все работы по услуге <ArrowRight size={16} aria-hidden="true" /></a>
          </li>;
          return <li key={direction.id} id={direction.id}>
            <a className="catalog-service" href={suggestion?.anchor ? `${url}#${suggestion.anchor}` : url}>
              <CatalogThumbnail direction={direction} />
              <div className="catalog-service-copy">
                <h3>{suggestion?.next || direction.catalogTitle}</h3>
                <p>{direction.catalogDescription}</p>
                {!suggestion && <StartingPrice direction={direction} />}
              </div>
              <ArrowRight className="catalog-service-arrow" size={17} aria-hidden="true" />
            </a>
          </li>;
        })}
      </ul>
    </section>)}
    <div className="catalog-help">
      <div>
        <h2>{count ? 'Не знаете, какую услугу выбрать?' : 'Нужна помощь с поиском?'}</h2>
        <p>{count ? 'Расскажите, что беспокоит в машине.' : 'Попробуйте название детали или опишите симптом мастеру.'}</p>
      </div>
      <button className="button secondary" type="button" onClick={() => onSelect(count ? '' : query.trim(), true)}>Задать вопрос мастеру<ArrowUpRight size={18} aria-hidden="true" /></button>
    </div>
  </section>;
}

export function DirectionPrices({ direction, onSelect, contact, messengers }) {
  const priceList = useRef(null);
  useEffect(() => {
    const hash = location.hash;
    if (hash === '#direction-prices' && priceList.current) priceList.current.open = true;
    if (!/^#work-\d+-\d+$/.test(hash)) return;
    const row = document.getElementById(hash.slice(1));
    if (row) row.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);
  const related = direction.related.map(directionBySlug);
  const { workLink } = direction;
  const media = direction.photo || (direction.image && { file: `service-${direction.image}.webp`, alt: '' });
  const consult = () => onSelect(direction.name, true);
  const sections = direction.groups.filter(group => group.anchor);
  const photoEstimate = direction.photoGuide && messengers;
  return <article className={`price-page direction-page wrap${direction.photoGuide ? ' bodywork-page' : ''}`}>
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <a href={BASE}>Главная</a><span aria-hidden="true">/</span><a href={`${BASE}prices.html`}>Все услуги</a>
      <span className="breadcrumb-current-separator" aria-hidden="true">/</span><span aria-current="page">{direction.name}</span>
    </nav>
    <header className="direction-hero">
      <div>
        <p className="direction-location"><MapPin size={16} aria-hidden="true" />Москва, Соколиная Гора</p>
        <h1>{direction.h1}</h1>
        <p className="direction-lead">{direction.lead}</p>
        <StartingPrice direction={direction} />
        <div className="direction-actions">
          <button className="button primary" type="button" onClick={consult}>Консультация<ArrowUpRight size={19} /></button>
          <a className="button secondary" href="#direction-prices" onClick={() => { if (priceList.current) priceList.current.open = true; }}>Смотреть цены</a>
        </div>
      </div>
      {media && <figure className="direction-photo">
        <img src={`${BASE}assets/${media.file}`} width={512} height={320} alt={media.alt} decoding="async" fetchPriority="high" />
        {photoEstimate && <a className="photo-action" href="#photo-estimate"><Camera size={18} aria-hidden="true" />Оценить по фото<ArrowRight size={16} aria-hidden="true" /></a>}
      </figure>}
    </header>
    <div className="direction-body">
      <div className="direction-content">
        <RepairPicker direction={direction} onSelect={onSelect} priceList={priceList} />
        {direction.detailPhoto && <section className="wiring-check">
          <img src={`${BASE}assets/${direction.detailPhoto.file}`} alt={direction.detailPhoto.alt}
            loading="lazy" decoding="async" width={960} height={640} />
          <div>
            <h2>{direction.heading}</h2>
            <p>{direction.text}</p>
          </div>
        </section>}
        <section id="direction-prices">
          <h2>{direction.priceHeading || 'Работы и цены'}</h2>
          <p>{direction.priceNote || 'Точную стоимость согласуем перед ремонтом.'}</p>
          {sections.length > 0 && <nav className="work-index" aria-label="Перейти к ценам">
            {sections.map(group => <a key={group.anchor} href={`#${group.anchor}`}>{group.label}</a>)}
            {photoEstimate && <a href="#photo-estimate"><Camera size={17} aria-hidden="true" />Оценка по фото</a>}
          </nav>}
          <p className="price-instruction">Нажмите на работу, чтобы уточнить цену для вашей машины.</p>
          <DirectionPriceList direction={direction} onSelect={onSelect} priceList={priceList} />
        </section>
        {!direction.detailPhoto && direction.heading && direction.text && <section>
          <h2>{direction.heading}</h2>
          <p>{direction.text}</p>
          {workLink && <a className="text-link" href={`${BASE}${directionBySlug(workLink.slug).path}#${workLink.anchor}`}>
            {workLink.label}<ArrowRight size={17} aria-hidden="true" />
          </a>}
        </section>}
        {direction.question && direction.answer && <section>
          <h2>{direction.question}</h2>
          <p>{direction.answer}</p>
        </section>}
        {direction.questions && <section className="bodywork-faq">
          <h2>Частые вопросы</h2>
          <div className="faq-list">{direction.questions.map(([question, answer]) =>
            <details key={question}><summary>{question}<CaretDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>
          )}</div>
        </section>}
      </div>
      <section className="direction-contact">
        {photoEstimate && <div className="photo-estimate" id="photo-estimate">
          <h2><Camera size={22} aria-hidden="true" />Оценка по фото</h2>
          <p>{direction.photoGuide}</p>
          {messengers}
          <small>По снимкам назовём примерную цену. Точную согласуем после осмотра.</small>
        </div>}
        <div>
          <h2>{photoEstimate ? 'Запись на осмотр' : 'Стоимость и время визита'}</h2>
          <p><a href={contact.maps} target="_blank" rel="noreferrer">{contact.address}</a>{contact.hours && <> · {contact.hours.toLowerCase()}</>}</p>
        </div>
        <div className="direction-actions">
          <button className="button primary" type="button" onClick={() => onSelect(direction.name)}>Оставить заявку<ArrowUpRight size={19} /></button>
          <a className="button secondary" href={contact.phone}><Phone size={18} />{contact.phoneLabel}</a>
        </div>
      </section>
    </div>
    <nav className="other-directions" aria-label="Смежные услуги">
      <h2>Смежные услуги</h2>
      <ul>{related.map(item => <li key={item.id}><a href={BASE + item.path}>{item.catalogTitle}<ArrowRight size={17} /></a></li>)}
        <li><a href={`${BASE}prices.html`}>Все услуги<ArrowRight size={17} /></a></li>
      </ul>
    </nav>
  </article>;
}
