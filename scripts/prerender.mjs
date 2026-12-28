#!/usr/bin/env node
/* Turns the built single-page site into ready HTML pages for search engines:
   the home page, the full price list and one page per direction, each with its own title,
   description, canonical address and structured data; then writes sitemap.xml and robots.txt.
   Every address comes from site.json → siteUrl, so moving to another domain is one edit there. */
import { searchMetadata, serviceAreas } from '../src/data/search-metadata.js';
import { cards } from './share-cards.mjs';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { personalDataPages } from '../src/personal-data.js';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const client = path.join(root, 'dist', 'client');
const entry = path.join(root, 'dist', 'ssr', 'entry-server.js');
for (const file of [path.join(client, 'index.html'), entry]) if (!existsSync(file)) throw new Error('Prerender input is missing: ' + file);

const { render, directions, faq, site } = await import(pathToFileURL(entry).href);
const base = process.env.SITE_BASE_PATH || '/big-site/';
// SITE_URL overrides site.json for one build (e.g. the html pack for another domain).
const siteUrl = (process.env.SITE_URL || site.siteUrl || '').replace(/\/?$/, '/');
if (!/^https?:\/\//.test(siteUrl)) throw new Error('site.json → siteUrl must be an absolute address, e.g. https://example.ru/');
// A stalled stylesheet request otherwise blocks painting even the prerendered phone and prices.
// Vite emits absolute font/image URLs using the configured base.
const template = readFileSync(path.join(client, 'index.html'), 'utf8')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => {
    if (!href.startsWith(base + 'assets/')) throw new Error('Unexpected stylesheet: ' + href);
    const css = readFileSync(path.join(client, href.slice(base.length)), 'utf8');
    return `<style>${css}</style>`;
  });
if (!template.includes('<div id="root"></div>')) throw new Error('index.html has no empty <div id="root"></div> to fill');

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const amount = (price) => Number(String(price).replace(/\D/g, '')) || 0;

// Keep the complete preview before the inline CSS, available without running JavaScript.
function shareTags(file, url, title, description) {
  const slug = path.basename(file, '.html');
  const card = cards[slug];
  const imagePath = `assets/share/${slug}.jpg`;
  if (!card?.alt || !existsSync(path.join(client, imagePath))) {
    throw new Error(`Missing preview for ${file}. Check scripts/share-cards.mjs and export the covers.`);
  }
  const image = siteUrl + imagePath;
  const alt = `${card.heading.replace(/\n/g, ' ')}. ${card.alt}`;
  const tags = {
    'og:title': title, 'og:type': 'website', 'og:url': url, 'og:description': description,
    'og:image': image, ...(image.startsWith('https://') && { 'og:image:secure_url': image }),
    'og:image:type': 'image/jpeg', 'og:image:width': '1200',
    'og:image:height': '630', 'og:image:alt': alt,
    'og:site_name': 'Big One Garage', 'og:locale': 'ru_RU',
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  };
  return Object.entries(tags).map(([key, value]) =>
    `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`
  ).join('\n    ');
}

function page({ file, route, title, description, keywords, ld = [], noindex = false }) {
  const url = siteUrl + file.replace(/(^|\/)index\.html$/, '');
  const keywordTag = keywords ? `\n    <meta name="keywords" content="${escape(keywords)}">` : '';
  let html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>\n    ${shareTags(file, url, title, description)}`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}">${keywordTag}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, start) => start + escape(url))
    .replace('</head>', () => `${noindex ? '<meta name="robots" content="noindex, follow">' : ''}${ld.map(jsonLd).join('')}</head>`);
  const body = render(base + route);
  if (body.length < 2000) throw new Error(`Prerender of ${file} produced almost no content`);
  // data-page says which page this file is, so it opens correctly under any address (/prices, /prices.html, a builder's own URL).
  html = html.replace('<div id="root"></div>', () => `<div id="root" data-page="${escape(base + route)}">${body}</div>`);
  const target = path.join(client, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, html);
  return url;
}

const breadcrumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const serviceData = (direction) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': siteUrl + direction.path + '#service',
  url: siteUrl + direction.path,
  name: direction.h1,
  description: direction.lead,
  image: siteUrl + 'assets/' + cards[direction.slug].file,
  provider: { '@id': siteUrl + '#garage' },
  areaServed: serviceAreas,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: direction.name,
    itemListElement: direction.groups.flatMap(group => group.rows.filter(row => amount(row.price)).map(row => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: [group.name.replace(/:\s*$/, ''), row.name].filter(Boolean).join(' — ') },
      priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'RUB', [String(row.price).startsWith('от ') ? 'minPrice' : 'price']: amount(row.price) },
    }))),
  },
});

const faqData = questions => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: questions.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
const urls = [];
urls.push(page({
  file: 'index.html', route: '',
  ...searchMetadata.home,
  ld: [faqData(faq)],
}));
urls.push(page({
  file: 'prices.html', route: 'prices.html',
  ...searchMetadata.prices,
  ld: [breadcrumbs([['Главная', siteUrl], ['Все услуги', siteUrl + 'prices.html']])],
}));
for (const direction of directions) {
  const metadata = searchMetadata[direction.slug];
  const description = metadata.description.replace('{price}', () => {
    if (!direction.from) throw new Error('Missing starting price for ' + direction.slug);
    return `от ${direction.from.toLocaleString('ru-RU').replace(/\s/g, ' ')} ₽`;
  });
  urls.push(page({
    file: direction.path, route: direction.path,
    title: `${metadata.title} | Big One Garage`, description,
    keywords: metadata.keywords,
    ld: [breadcrumbs([['Главная', siteUrl], ['Все услуги', siteUrl + 'prices.html'], [direction.name, siteUrl + direction.path]]),
      serviceData(direction), ...(direction.questions ? [faqData(direction.questions)] : [])],
  }));
}

const legalDescriptions = {
  privacy: 'Какие данные получает Big One Garage при записи на ремонт, для чего они нужны, как долго хранятся и куда обратиться с вопросами.',
  consent: 'Какие данные вы передаёте при отправке заявки в автосервис, как их использует ООО «БигВан» и как отозвать согласие.',
};
for (const [key, { path: route, title }] of Object.entries(personalDataPages)) {
  // Keep legal documents crawlable so search engines can read their noindex directive.
  page({
    file: route, route, title: `${title} | The Big One Garage`,
    description: legalDescriptions[key],
    noindex: true,
  });
}

writeFileSync(path.join(client, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(loc => `  <url><loc>${escape(loc)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(path.join(client, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${base}api/\nClean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&utm_referer&utm_ya_campaign&yclid\nClean-param: q ${base}prices.html\n\nSitemap: ${siteUrl}sitemap.xml\n`);
if (base === '/') copyFileSync(path.join(root, 'deploy', 'apache.htaccess'), path.join(client, '.htaccess'));
// The 404 page is plain HTML: point its links at the current base path.
const notFound = path.join(client, '404.html');
if (existsSync(notFound)) {
  let html = readFileSync(notFound, 'utf8').replaceAll('/big-site/', base);
  const description = 'По этой ссылке нет страницы. Перейдите на главную Big One Garage или откройте каталог услуг и цен автосервиса.';
  html = html.replace(/<title>([^<]+)<\/title>/, (tag, title) =>
    `${tag}\n<meta name="description" content="${escape(description)}">\n${shareTags('404.html', siteUrl + '404.html', title, description)}`);
  // The same Metrika counter as on the other pages, so visits to missing addresses are counted too.
  const counter = template.match(/<script type="text\/javascript">[\s\S]*?mc\.yandex\.ru\/metrika[\s\S]*?<\/script>/)?.[0];
  if (counter && !html.includes('mc.yandex.ru/metrika')) html = html.replace('</head>', () => `${counter}\n</head>`);
  writeFileSync(notFound, html);
}
console.log(`Prerendered ${urls.length + Object.keys(personalDataPages).length} pages (${urls.length} indexable), sitemap.xml and robots.txt for ${siteUrl}`);
