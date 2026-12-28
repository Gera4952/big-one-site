import { useEffect, useRef, useState, useId } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight, Phone, MapPin, List, X, CheckCircle, CaretDown, MagnifyingGlass, ChatCircleDots, WhatsappLogo, TelegramLogo, Star, Clock, ShieldCheck, Eye, Handshake, CreditCard, MapTrifold, ListChecks, Wrench, Camera } from '@phosphor-icons/react';
import { ServiceCatalog, DirectionPrices, CatalogThumbnail } from './components/FullPriceList.jsx';
import { WorkshopVideo } from './components/WorkshopVideo.jsx';
import { BodyGuide } from './components/BodyGuide.jsx';
import { TopicIcon } from './components/TopicIcon.jsx';
import { symptomRoutes } from './data/service-catalog.js';
import { PersonalData } from './components/PersonalData.jsx';
import { consentVersion, personalDataPages } from './personal-data.js';
import { LeadCaptcha } from './components/LeadCaptcha.jsx';
import { directionById, directionBySlug, directions, pageOf, rowsOf } from './seo.js';
import { yandexReviews } from './data/yandex-reviews.js';
import { site, whatsappUrl, telegramUrl, maxUrl, vkUrl, hoursText, openStatus } from './site.js';

const BASE = import.meta.env.BASE_URL;
const leadsUrl = import.meta.env.VITE_SITE_LEADS_URL || site.leadsUrl;
const captchaSiteKey = leadsUrl ? (import.meta.env.VITE_SITE_TURNSTILE_KEY?.trim() || site.turnstileSiteKey?.trim()) : '';
const phone = 'tel:+79160981891';
const phoneLabel = '8 916 098 18 91';
const maps = 'https://yandex.ru/maps/org/the_big_one_garage/152908357603/';
const address = 'Москва, 9-я улица Соколиной Горы, 8, стр. 11';
const contact = { phone, phoneLabel, address, maps, hours: hoursText() };
const mapWidget = 'https://yandex.ru/map-widget/v1/org/the_big_one_garage/152908357603/';
const trustIcons = { shield: ShieldCheck, eye: Eye, handshake: Handshake, card: CreditCard, chat: ChatCircleDots, star: Star, list: ListChecks, wrench: Wrench, clock: Clock };
const photoCredits = directions.flatMap(({ id, catalogTitle, photo, detailPhoto }) =>
  [photo, detailPhoto].filter(image => image?.credit).map(image => ({ id: id + image.file, catalogTitle, photo: image })));
const bodyServices = ['svarochnye-raboty', 'pokraska-avtomobilya'].map(directionBySlug);
const featuredServices = ['svarochnye-raboty', 'tehnicheskoe-obsluzhivanie'].map(directionBySlug);
const canSendPhoto = Boolean(whatsappUrl || telegramUrl || maxUrl);
const mainServices = ['body-paint', 'modal-412250', 'modal-412249', 'modal-412318', 'modal-412321', 'modal-412324'].map(directionById);
const visits = ['Сегодня', 'Завтра', 'На этой неделе', 'Пока только узнать цену'];
const leadLabel = (...parts) => parts.filter(Boolean).join(' · ');
const ratingText = site.rating ? `${Number(site.rating.value).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}` : null;
const reviewWord = (n) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'отзыв' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'отзыва' : 'отзывов'; };

/* Responsive AVIF with WebP and JPEG fallbacks. */
function Photo({ name, full, width, height, sizes = '100vw', alt, className = '', priority = false }) {
  const set = (ext) => `${BASE}assets/${name}-720.${ext} 720w, ${BASE}assets/${name}-${full}.${ext} ${full}w`;
  return <picture className={className}>
    <source type="image/avif" srcSet={`${BASE}assets/${name}-480.avif 480w, ${set('avif')}`} sizes={sizes} />
    <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
    <img src={`${BASE}assets/${name}-${full}.jpg`} srcSet={set('jpg')} sizes={sizes} width={width} height={height} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
  </picture>;
}

function ContactMap() {
  const card = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, []);

  return <figure ref={card} className="map-card">
    {visible ? <iframe title="The Big One Garage на Яндекс Картах" src={mapWidget} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <div className="map-placeholder" aria-hidden="true" />}
    <figcaption><a href={maps} target="_blank" rel="noreferrer"><MapTrifold size={18} />Открыть маршрут в Яндекс Картах<ArrowUpRight size={16} /></a></figcaption>
  </figure>;
}

function Brand() {
  return <a className="brand" href={BASE}><img src={`${BASE}assets/big-one-garage-logo.webp`} alt="The Big One Garage" width={299} height={170} /></a>;
}

function FeaturedServices() {
  return <nav className="featured-services" aria-label="Основные услуги">
    {featuredServices.map(direction => {
      const examples = rowsOf(direction).filter(row => row.homeLabel);
      return <a key={direction.slug} href={BASE + direction.path}>
        <div className="work-thumb"><CatalogThumbnail direction={direction} loading="eager" /></div>
        <h2>{direction.catalogTitle}<ArrowUpRight size={22} aria-hidden="true" /></h2>
        {examples.length ? examples.map(row =>
          <span key={row.name}>{row.homeLabel}<strong>{row.price}</strong></span>
        ) : <>
          <span>{direction.priceFor}<strong>от {direction.from.toLocaleString('ru-RU')} ₽</strong></span>
          <span>{direction.catalogDescription}</span>
        </>}
      </a>;
    })}
  </nav>;
}

function Messengers({ className = '', draft }) {
  if (!canSendPhoto) return null;
  const suffix = draft ? `?text=${encodeURIComponent(draft)}` : '';
  return <div className={`messengers ${className}`.trim()}>
    {whatsappUrl && <a className="messenger whatsapp" href={whatsappUrl + suffix} target="_blank" rel="noreferrer"><WhatsappLogo size={22} weight="fill" aria-hidden="true" />WhatsApp</a>}
    {telegramUrl && <a className="messenger telegram" href={telegramUrl + suffix} target="_blank" rel="noreferrer"><TelegramLogo size={22} weight="fill" aria-hidden="true" />Telegram</a>}
    {maxUrl && <a className="messenger max" href={maxUrl} target="_blank" rel="noreferrer"><ChatCircleDots size={22} weight="fill" />MAX</a>}
  </div>;
}

function OpenStatus({ className = '' }) {
  // Computed after the page opens: the prerendered HTML cannot know the visitor's time.
  const [status, setStatus] = useState(null);
  useEffect(() => { setStatus(openStatus()); const timer = setInterval(() => setStatus(openStatus()), 60000); return () => clearInterval(timer); }, []);
  if (!status) return null;
  return <small className={`open-status ${status.open ? 'is-open' : ''} ${className}`.trim()}><i aria-hidden="true" />{status.text}</small>;
}

const steps = [
  ['Уточняем, что беспокоит', 'Когда появился звук, ошибка или вибрация? От этого зависит, с чего начнём проверку.'],
  ['Показываем причину', 'Объясним, какие работы нужны сейчас и что можно отложить.'],
  ['Согласуем цену', 'Если найдём ещё одну неисправность, свяжемся с вами до дополнительных работ.'],
];
export const faq = [
  ['Как записаться на ремонт?', 'Позвоните или оставьте заявку. Назовите марку и модель, расскажите, что беспокоит. Подберём удобное время визита и скажем, с какой проверки начнём.'],
  ['Сколько будет стоить ремонт?', 'Цены на типовые работы есть в прайсе. Если знаете, что нужно заменить, назовите модель машины, и мы сориентируем по стоимости. Если причина поломки пока неясна, сначала осмотрим машину и согласуем цену.'],
  ['Что, если найдёте другие неисправности?', 'Расскажем, что обнаружили, сколько стоит устранить проблему и можно ли отложить ремонт. Дополнительные работы делаем только после вашего согласия.'],
  ['Какие автомобили вы обслуживаете?', 'Работаем с автомобилями любых марок и годов выпуска. При записи сообщите модель, год и двигатель, если знаете. Это поможет подобрать детали и оценить работу.'],
  ['Можно приехать со своими запчастями?', 'Да. Перед визитом сообщите артикул или пришлите фото упаковки. Мастер подскажет, подходят ли детали к вашей машине.'],
  ['Заявка на сайте сразу бронирует время?', 'Мы перезвоним по указанному номеру, ответим на вопросы и подтвердим время визита, если вы решите записаться.'],
  ['Где находится сервис?', `${address.replace('стр.', 'строение')}.${hoursText() ? ` ${hoursText()}.` : ''} Ссылка на маршрут есть в разделе «Контакты и проезд».`],
];

/* Open dialogs, newest last. Each one adds a history entry, so the phone's Back button closes
   the dialog instead of leaving the site; closing with the cross goes back through that entry. */
const openDialogs = [];
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { openDialogs.pop()?.(); });
const nativeDialog = typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype;

function Dialog({ title, children, onClose }) {
  const titleId = useId(); const ref = useRef(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const close = () => history.back();
  useEffect(() => {
    const previous = document.activeElement;
    if (nativeDialog) ref.current.showModal(); else { ref.current.setAttribute('open', ''); ref.current.querySelector('.close')?.focus(); }
    const old = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const entry = () => closeRef.current();
    openDialogs.push(entry); history.pushState({ dialog: openDialogs.length }, '');
    const escape = (event) => { if (!nativeDialog && event.key === 'Escape') close(); };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      // Removed by the page itself (not via Back): forget it; its history entry then does nothing.
      const index = openDialogs.indexOf(entry); if (index !== -1) openDialogs.splice(index, 1);
      document.body.style.overflow = old; previous?.focus?.();
    };
  }, []);
  return <>{!nativeDialog && <div className="dialog-backdrop" onClick={close} />}<dialog ref={ref} className={nativeDialog ? '' : 'dialog-fallback'} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === ref.current) close(); }} aria-labelledby={titleId} aria-modal="true">
    <div className="dialog-content">
      <button className="close icon-button" onClick={close} aria-label="Закрыть"><X size={22} /></button>
      <h2 id={titleId}>{title}</h2>
      {children}
    </div>
  </dialog></>;
}

/* Request id for duplicate protection; older iPhones have no crypto.randomUUID. */
function requestId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/* "+7 (916) 098-18-91" while typing; 8… and 9… are read as Russian numbers. */
function formatPhone(value) {
  let d = value.replace(/\D/g, '');
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1); else if (d[0] !== '7') d = '7' + d;
  d = d.slice(0, 11);
  const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
  return '+7' + (p[0] ? ` (${p[0]}` : '') + (p[0].length === 3 ? ')' : '') + (p[1] ? ` ${p[1]}` : '') + (p[2] ? `-${p[2]}` : '') + (p[3] ? `-${p[3]}` : '');
}
function PhoneInput({ label = false }) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState('');
  return <>
    <input required name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+7 (___) ___-__-__" maxLength={18} aria-label={label ? undefined : 'Ваш телефон'}
      value={value} onChange={e => { setValue(formatPhone(e.target.value)); setHint(''); }}
      onBlur={() => setHint(value && value.replace(/\D/g, '').length !== 11 ? 'Номер неполный: нужно 10 цифр после +7.' : '')} aria-invalid={Boolean(hint)} />
    {hint && <small className="field-hint">{hint}</small>}
  </>;
}

/* The same form sends from the homepage, service dialogs and price pages. */
function useLead(service, selectedWork) {
  const [status, setStatus] = useState('idle'), [error, setError] = useState(''), [started] = useState(Date.now());
  const [captchaToken, setCaptchaToken] = useState(''), [captchaAttempt, setCaptchaAttempt] = useState(0);
  const key = useRef(null);
  function resetCaptcha() { setCaptchaToken(''); setCaptchaAttempt(value => value + 1); }
  async function submit(e) {
    e.preventDefault(); if (status === 'sending') return;
    const form = e.currentTarget; const fields = Object.fromEntries(new FormData(form));
    if (!/^[78]\d{10}$/.test(fields.phone.replace(/\D/g, ''))) { setError('Введите российский номер: +7 и ещё 10 цифр.'); form.elements.phone.focus(); return; }
    for (const name of ['name', 'make', 'model', 'plate', 'message']) fields[name] = fields[name].trim();
    if (!fields.message && selectedWork) fields.message = `Уточнить стоимость: ${selectedWork}`;
    const missing = ['name', 'make', 'model', 'message'].find(name => !fields[name]);
    if (missing) { setError('Заполните обязательные поля.'); form.elements[missing].focus(); return; }
    if (captchaSiteKey && !captchaToken) { setError('Дождитесь завершения проверки безопасности.'); return; }
    const carName = [fields.make, fields.model].map(part => part.replace(/·/g, ' ')).join(' ');
    const car = fields.plate ? `${carName} · ${fields.plate.replace(/·/g, '').toUpperCase()}` : carName;
    key.current ??= requestId();
    setStatus('sending'); setError('');
    const params = new URLSearchParams(location.search); const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(leadsUrl || `${BASE}api/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ ...fields, car, consent_version: consentVersion, captcha_token: captchaToken, service, started, id: key.current, source: location.pathname, utm: Object.fromEntries([...params].filter(([k]) => /^utm_(source|medium|campaign|term|content)$/.test(k))) }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.ok !== true || (leadsUrl && !Number.isInteger(body.id))) throw new Error(body.error || 'Не получили подтверждение отправки.');
      setStatus('success'); window.dispatchEvent(new CustomEvent('bigone:lead-sent', { detail: { service } }));
    } catch (err) {
      if (captchaSiteKey) resetCaptcha();
      setStatus('idle'); setError(err.name === 'AbortError' ? 'Не получили подтверждение отправки. Позвоните нам или попробуйте ещё раз.' : err.message);
    } finally { clearTimeout(timer); }
  }
  return { status, error, submit, setCaptchaToken, captchaAttempt, resetCaptcha };
}

function LeadForm({ service = '', selectedWork = false, initialMessage = '' }) {
  const [visit, setVisit] = useState('');
  const bodywork = bodyServices.some(item => service === item.name || service.startsWith(item.name + ' — '));
  const example = bodywork ? 'Например, появилась ржавчина на правой задней арке'
    : selectedWork ? 'Например, год выпуска или двигатель' : 'Например, стучит спереди на кочках';
  const { status, error, submit, setCaptchaToken, captchaAttempt, resetCaptcha } = useLead(leadLabel(service, visit && `удобно: ${visit.toLowerCase()}`), selectedWork && service);
  if (status === 'success') return <div className="success" role="status"><CheckCircle size={36} weight="light" /><h3>Заявка отправлена</h3><p>Перезвоним по указанному номеру.</p><a href={phone}>Если вопрос срочный: {phoneLabel}</a></div>;
  return <form onSubmit={submit} className="lead-form">
    {service && !initialMessage && <p className="selected-service">{service}</p>}
    <div className="lead-fields-grid">
      <label>Имя<input name="name" autoComplete="given-name" maxLength={80} required /></label>
      <label>Телефон<PhoneInput label /></label>
      <label>Марка<input name="make" maxLength={40} required /></label>
      <label>Модель<input name="model" maxLength={50} required /></label>
    </div>
    <label>{selectedWork ? <>Комментарий <span className="optional">необязательно</span></> : 'Что нужно сделать или что беспокоит?'}
      <textarea name="message" defaultValue={initialMessage} placeholder={example} maxLength={2000} rows={selectedWork ? 2 : 3} required={!selectedWork} />
    </label>
    <details className="lead-extra">
      <summary>Время визита и госномер <span>необязательно</span><CaretDown size={18} /></summary>
      <div className="lead-extra-fields">
        <ChoiceChips label="Когда удобно приехать?" options={visits} value={visit} onChange={setVisit} />
        <label>Госномер<input name="plate" autoCapitalize="characters" spellCheck={false} maxLength={20} placeholder="А123ВС 777" /></label>
      </div>
    </details>
    <div className="honeypot" aria-hidden="true"><label>Ваш сайт<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <div className="consent">
      <label><input type="checkbox" name="consent" required value="yes" />Даю согласие на обработку персональных данных для ответа на заявку.</label>
      <div className="consent-documents">
        <a href={BASE + personalDataPages.consent.path} target="_blank" rel="noopener">{personalDataPages.consent.title}</a>
        <a href={BASE + personalDataPages.privacy.path} target="_blank" rel="noopener">{personalDataPages.privacy.title}</a>
      </div>
    </div>
    {captchaSiteKey && <LeadCaptcha siteKey={captchaSiteKey} onToken={setCaptchaToken} attempt={captchaAttempt} onRetry={resetCaptcha} />}
    <p className="form-error" role="alert">{error}</p>
    <button className="button primary" disabled={status === 'sending'}>{status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}<ArrowUpRight size={20} /></button>
    <p className="form-note">{site.responseTime || 'Перезвоним, чтобы ответить на вопрос и согласовать визит.'}</p>
  </form>;
}

function Consultation({ service, selectedWork, symptom }) {
  // Mount the captcha only on request and keep the draft when switching to the phone.
  const [formState, setFormState] = useState('unopened');
  const showForm = formState === 'open';
  const guide = canSendPhoto && bodyServices.find(item => item.name === service || service.startsWith(item.name + ' — '))?.photoGuide;
  const draft = symptom ? `Здравствуйте! Нужна консультация. ${symptom}. Подскажите, с чего начать проверку?`
    : guide ? `Здравствуйте! Подскажите, пожалуйста, стоимость по фото. Интересует услуга «${service}».`
    : selectedWork ? `Здравствуйте! Хочу уточнить стоимость и время визита. ${service}.` : '';
  return <div className="consultation">
    {!showForm && <>{(selectedWork || symptom) && <p className="selected-service">{symptom || service}</p>}<p className="consultation-intro">{guide
      ? `Для предварительной оценки отправьте фото в мессенджер. ${guide}`
      : 'Расскажите, что случилось с машиной. Обсудим работу и стоимость — записываться сразу не обязательно.'}</p>
    <a className="consultation-phone" href={phone}><Phone size={22} /><span>{phoneLabel}<small>{hoursText()}</small></span><ArrowUpRight size={19} /></a>
    <Messengers className={guide ? 'photo-chat' : ''} draft={draft} /></>}
    <div className={`consultation-request${showForm ? ' is-form' : ''}`}>
      <button className="text-link" type="button" aria-expanded={showForm} aria-controls="consultation-form" onClick={() => setFormState(showForm ? 'hidden' : 'open')}>{showForm ? 'Вернуться к телефону и мессенджерам' : 'Удобнее, чтобы мы перезвонили?'}<CaretDown size={18} /></button>
      <div id="consultation-form" hidden={!showForm}>{formState !== 'unopened' && <LeadForm service={service} selectedWork={selectedWork} initialMessage={symptom} />}</div>
    </div>
  </div>;
}

/* Single-choice chips that behave as one radio group for screen readers and keyboards. */
function ChoiceChips({ label, options, value, onChange }) {
  const name = useId();
  return <fieldset className="choice"><legend className="choice-label">{label}</legend>
    <div className="choice-options">{options.map(option => <label key={option}><input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} /><span>{option}</span></label>)}</div>
  </fieldset>;
}

/* The home page offer is rendered only when site.json provides a title. */
function Promo({ promo, onAsk }) {
  return <section className="promo" id="promo" aria-labelledby="promo-title">
    <div className="promo-inner wrap">
      <div className="promo-copy">
        {promo.eyebrow && <small className="eyebrow">{promo.eyebrow}</small>}
        <h2 id="promo-title">{promo.title}</h2>
        {promo.text && <p>{promo.text}</p>}
        {promo.was && promo.free && <p className="promo-price"><s>{promo.was}</s><b>0 ₽</b><span>{promo.free}</span></p>}
        {promo.note && <small className="promo-note">{promo.note}</small>}
      </div>
      <div className="promo-actions">
        <button className="button primary" type="button" onClick={() => onAsk(promo.service || promo.title)}>{promo.button || 'Записаться'}<ArrowUpRight size={20} /></button>
      </div>
    </div>
  </section>;
}

function Heading({ eyebrow, title, link }) {
  return <div className="section-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>{link}</div>;
}

function Reviews() {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const progress = useRef(null);

  useEffect(() => {
    const list = track.current;
    function updateEdges() {
      const { scrollLeft, clientWidth, scrollWidth } = list;
      const start = scrollLeft < 2, end = scrollWidth - clientWidth - scrollLeft < 2;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
      if (scrollWidth) progress.current.style.transform = `scaleX(${Math.min(1, (clientWidth + Math.max(0, scrollLeft)) / scrollWidth)})`;
    }
    updateEdges();
    list.addEventListener('scroll', updateEdges, { passive: true });
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(updateEdges) : null;
    if (resize) resize.observe(list);
    else window.addEventListener('resize', updateEdges);
    return () => {
      if (resize) resize.disconnect();
      else window.removeEventListener('resize', updateEdges);
      list.removeEventListener('scroll', updateEdges);
    };
  }, []);

  function move(direction) {
    const list = track.current;
    const [first, second] = list.children;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const left = (Math.round(list.scrollLeft / step) + direction) * step;
    list.scrollTo({ left });
  }

  return <section className="reviews section wrap" id="reviews" aria-labelledby="reviews-title">
    <div className="reviews-heading">
      <div>
        <h2 id="reviews-title">Отзывы клиентов</h2>
        <p>Отзывы с Яндекс Карт в кратком пересказе</p>
      </div>
      <a className="button secondary" href={`${maps}reviews/`} target="_blank" rel="noreferrer">Все отзывы<ArrowUpRight size={18} aria-hidden="true" /></a>
    </div>
    <ul className="review-track" id="review-track" ref={track} aria-label="Отзывы из Яндекс Карт" role="list" tabIndex={0}>
      {yandexReviews.map(({ author, text }) => <li className="review-tile" key={author}>
        <div className="review-tile-stars" role="img" aria-label="5 из 5 звёзд">
          {Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} weight="fill" aria-hidden="true" />)}
        </div>
        <p>{text}</p>
        <div className="review-author">{author}</div>
      </li>)}
    </ul>
    <div className="review-controls">
      <div className="review-progress" aria-hidden="true"><div ref={progress} /></div>
      <button className="icon-button" type="button" aria-label="Предыдущий отзыв" aria-controls="review-track" aria-disabled={edges.start} onClick={() => { if (!edges.start) move(-1); }}><ArrowLeft size={20} aria-hidden="true" /></button>
      <button className="icon-button" type="button" aria-label="Следующий отзыв" aria-controls="review-track" aria-disabled={edges.end} onClick={() => { if (!edges.end) move(1); }}><ArrowRight size={20} aria-hidden="true" /></button>
    </div>
  </section>;
}

/* `path` is passed when the page is prerendered at build time; in the browser it is the current address. */
export function App({ path = typeof location === 'undefined' ? BASE : location.pathname }) {
  const page = pageOf(path), home = page.type === 'home';
  const [menu, setMenu] = useState(false), [modal, setModal] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef(null);
  const navigation = useRef(null);
  const menuButton = useRef(null);
  // Only animate sections as they enter from below. No JS or reduced motion leaves everything visible.
  useEffect(() => {
    if (!window.IntersectionObserver || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.boundingClientRect.top > 0) entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.featured-work, .section-heading, .car-figure, .promo-inner, .about-photo, .reviews-heading, .catalog-section h2, .direction-photo img')
      .forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let previous;
    const update = () => {
      const pastTop = window.scrollY > 16;
      if (pastTop === previous) return;
      previous = pastTop;
      setScrolled(pastTop);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!menu) return;
    navigation.current?.querySelector('a')?.focus({ preventScroll: true });
    const dismiss = (event) => {
      if (!header.current?.contains(event.target)) setMenu(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [menu]);
  const closeMenuOnEscape = (event) => {
    if (event.key !== 'Escape' || !menu) return;
    setMenu(false);
    menuButton.current?.focus();
  };
  const openLead = settings => {
    setMenu(false);
    setModal(settings);
    window.dispatchEvent(new CustomEvent('bigone:lead-open', { detail: { service: settings.service } }));
  };
  const ask = (service = '', consultation = false, selectedWork = false) => openLead({ service, consultation, selectedWork });
  const nav = [['#reviews', 'Отзывы'], ['#about', 'Как работаем'], ['#contacts', 'Контакты']];
  return <>
    <a className="skip" href="#main">Перейти к содержанию</a>
    <header ref={header} className={`header${scrolled ? ' is-scrolled' : ''}`} onKeyDown={closeMenuOnEscape}>
      <div className="header-inner wrap">
        <Brand />
        <nav ref={navigation} id="site-navigation" aria-label="Основная навигация" className={menu ? 'open' : ''}>
          <a href={`${BASE}prices.html`} aria-current={page.type === 'prices' ? 'page' : undefined} onClick={() => setMenu(false)}>Услуги и цены</a>
          {canSendPhoto && <a href={`${home || page.direction?.photoGuide ? '' : BASE}#photo-estimate`} onClick={() => setMenu(false)}>Оценка по фото</a>}
          {nav.map(([hash, label]) => <a key={hash} href={`${home ? '' : BASE}${hash}`} onClick={() => setMenu(false)}>{label}</a>)}
        </nav>
        <a className="header-phone" href={phone} aria-label={`Позвонить: ${phoneLabel}`}><Phone size={20} aria-hidden="true" /><span className="header-phone-number">{phoneLabel}</span><span className="header-phone-action">Позвонить</span></a>
        <button ref={menuButton} className="menu-toggle icon-button" type="button" aria-label={menu ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menu} aria-controls="site-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={24} /> : <List size={24} />}</button>
      </div>
    </header>

    <main id="main" className={home ? 'home-page' : undefined}>{page.type === 'legal' ? <PersonalData document={page.document} photoCredits={photoCredits} />
      : page.type === 'prices' ? <ServiceCatalog onSelect={ask} />
      : page.type === 'direction' ? <DirectionPrices direction={page.direction} onSelect={ask} contact={contact}
          messengers={canSendPhoto ? <Messengers draft={`Здравствуйте! Подскажите, пожалуйста, стоимость по фото. Интересует услуга «${page.direction.catalogTitle}».`} /> : null} /> : <>
      <section className="hero">
        <WorkshopVideo />
        <div className="hero-copy wrap">
          {site.rating && <a className="hero-rating" href="#reviews"><Star size={18} weight="fill" /><b>{ratingText}</b><span>{site.rating.count} {reviewWord(site.rating.count)} на Яндекс Картах</span></a>}
          <p className="hero-location">Автосервис на Соколиной Горе</p>
          <h1>Комплексный ремонт <br />автомобилей</h1>
          <p className="hero-intro">Диагностика, ТО, ремонт двигателя, подвески и кузова для авто любых марок. Цену согласуем до начала работ.</p>
          <div className="hero-actions">
            <button className="button primary" onClick={() => ask('', true)}>Консультация<ArrowUpRight size={20} /></button>
            <a className="button secondary" href={`${BASE}prices.html`}>Услуги и цены</a>
          </div>
          <a className="hero-address" href={maps} target="_blank" rel="noreferrer"><MapPin size={20} /><span>{address}<OpenStatus /></span><ArrowUpRight size={16} /></a>
        </div>
        {canSendPhoto && <a className="photo-action" href="#photo-estimate"><Camera size={19} aria-hidden="true" />Оценить по фото<ArrowRight size={16} aria-hidden="true" /></a>}
      </section>
      <div className="featured-work wrap"><FeaturedServices /></div>

      <nav className="home-proof wrap" id="trust" aria-label="Мастерская и отзывы">
        <a href="#about">Фото мастерской <ArrowRight size={16} aria-hidden="true" /></a>
        <a href="#reviews">Отзывы из Яндекс Карт <ArrowRight size={16} aria-hidden="true" /></a>
      </nav>

      <section className="services wrap section" id="prices">
        <Heading title="Услуги и цены" link={<a className="heading-link" href={`${BASE}prices.html`}>Все услуги<ArrowRight size={18} /></a>} />
        <form className="finder-search" action={`${BASE}prices.html`} method="get" role="search">
          <MagnifyingGlass size={20} /><label className="sr-only" htmlFor="finder-q">Найти работу и цену</label>
          <input id="finder-q" name="q" type="search" placeholder="Пороги, ТО, колодки…" enterKeyHint="search" />
          <button className="button secondary" type="submit">Найти</button>
        </form>
        <section className="symptom-shortcuts" id="problems" aria-labelledby="symptom-heading">
          <h3 id="symptom-heading">Если знаете только симптом</h3>
          <p>Выберите, что беспокоит, чтобы задать вопрос мастеру.</p>
          <ul>{symptomRoutes.map(({ label, slug, icon }) => <li key={slug}>
            <button type="button" aria-haspopup="dialog" onClick={() => openLead({ service: 'Консультация', symptom: label, consultation: true })}>
              <TopicIcon name={icon} />
              <span>{label}</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </li>)}</ul>
        </section>
        <div className="service-grid">{mainServices.map(direction => {
          return <a className="service-card" key={direction.id} href={BASE + direction.path}>
            <div className="service-thumb"><CatalogThumbnail direction={direction} /></div>
            <div className="service-card-copy"><h3>{direction.catalogTitle}</h3><p>{direction.catalogDescription}</p>
              <p className="home-service-price"><strong>{direction.from ? `от ${direction.from.toLocaleString('ru-RU')} ₽` : 'После осмотра'}</strong>{direction.priceFor && <span>{direction.priceFor}</span>}</p>
              <ArrowRight size={18} aria-hidden="true" />
            </div>
          </a>;
        })}</div>
      </section>

      {canSendPhoto && <BodyGuide Messengers={Messengers} />}

      {site.promo?.title && <Promo promo={site.promo} onAsk={ask} />}

      <section className="about section" id="about">
        <div className="wrap">
          <section className="about-layout" id="masters" aria-labelledby="masters-title">
            <div className="about-copy">
              <h2 id="masters-title">Как проходит ремонт</h2>
              <ol className="steps" role="list">{steps.map(([title, text], index) => <li key={title}><span className="step-number" aria-hidden="true">0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
              {site.trust?.length > 0 && <ul className="workshop-notes">{site.trust.map(item => {
                const Icon = trustIcons[item.icon] || CheckCircle;
                return <li key={item.title}><Icon size={18} aria-hidden="true" /><div>{item.title}{item.text && <p>{item.text}</p>}</div></li>;
              })}</ul>}
            </div>
            <figure className="about-photo"><Photo name="workshop" full={1280} width={1280} height={853} sizes="(max-width: 759px) calc(100vw - 32px), (max-width: 1300px) 50vw, 620px" alt="Рабочая зона автосервиса Big One Garage" /></figure>
          </section>
        </div>
      </section>

      <Reviews />

      <section className="faq section wrap" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Частые вопросы</h2>
        <div className="faq-list">{faq.map(([q, a]) => <details key={q}><summary>{q}<CaretDown size={20} aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
        <button className="text-link faq-ask" type="button" onClick={() => ask('', true)}>Задать вопрос мастеру<ArrowUpRight size={18} aria-hidden="true" /></button>
      </section>

      <section className="contact section" id="contacts">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <h2>Контакты и проезд</h2>
            <a className="contact-phone" href={phone}><Phone size={24} />{phoneLabel}</a>
            <Messengers className="contact-messengers" />
            {hoursText() && <div className="contact-line contact-hours"><Clock size={20} /><span>{hoursText()}<OpenStatus /></span></div>}
            <a className="contact-line" href={maps} target="_blank" rel="noreferrer"><MapPin size={20} /><span>{address}<small>Построить маршрут</small></span><ArrowUpRight size={18} /></a>
            {site.entry && <p className="contact-entry"><b>Как заехать.</b> {site.entry}</p>}
            <a className="contact-line" href="mailto:thebigonegarage@bk.ru"><span>thebigonegarage@bk.ru<small>Написать на почту</small></span><ArrowUpRight size={18} /></a>
            <button className="button primary contact-cta" type="button" onClick={() => ask()}>Оставить заявку<ArrowUpRight size={20} /></button>
            {!site.hours?.length && <p className="form-note">Время визита уточняйте по телефону.</p>}
          </div>
          <ContactMap />
        </div>
      </section>
    </>}</main>

    <footer className="site-footer"><div className="wrap footer-grid">
      <div className="footer-brand"><Brand /></div>
      <div className="footer-col"><b>Контакты</b><a href={phone}>{phoneLabel}</a>{hoursText() && <span>{hoursText()}</span>}<a href={maps} target="_blank" rel="noreferrer">{address}</a><a href="mailto:thebigonegarage@bk.ru">thebigonegarage@bk.ru</a></div>
      <div className="footer-col"><b>Разделы</b><a href={`${BASE}prices.html`}>Все услуги</a><a href={BASE + directionBySlug('avtoelektrika').path}>Автоэлектрика</a>{nav.map(([hash, label]) => <a key={hash} href={`${home ? '' : BASE}${hash}`}>{label}</a>)}</div>
      {(whatsappUrl || telegramUrl || maxUrl || vkUrl) && <div className="footer-col"><b>Мы на связи</b>{whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>}{telegramUrl && <a href={telegramUrl} target="_blank" rel="noreferrer">Telegram</a>}{maxUrl && <a href={maxUrl} target="_blank" rel="noreferrer">MAX</a>}{vkUrl && <a href={vkUrl} target="_blank" rel="noreferrer">ВКонтакте</a>}<a href={`${maps}reviews/`} target="_blank" rel="noreferrer">Отзывы на Яндекс Картах</a></div>}
      <div className="footer-legal">
        <span>© {new Date().getFullYear()} The Big One Garage</span>
        {Object.values(personalDataPages).map(({ path, title }) => <a key={path} href={BASE + path}>{title}</a>)}
      </div>
    </div></footer>

    {modal && <Dialog title={modal.selectedWork ? 'Уточнить стоимость работы' : modal.consultation ? 'Задать вопрос мастеру' : 'Оставить заявку'} onClose={() => setModal(null)}>
      {modal.consultation ? <Consultation key={modal.symptom || modal.service} {...modal} /> : <LeadForm key={modal.service} service={modal.service} selectedWork={modal.selectedWork} />}
    </Dialog>}
  </>;
}
