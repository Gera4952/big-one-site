import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const root = process.env.SEO_BUILD_DIR || 'dist/client';
const read = file => readFile(path.join(root, file), 'utf8');
const bodywork = [
  { route: 'uslugi/svarochnye-raboty.html', start: 'от 2 500 ₽', count: 12, faqCount: 8 },
  { route: 'uslugi/pokraska-avtomobilya.html', start: 'от 4 500 ₽', count: 6, faqCount: 4 },
];

test('each sitemap address has its own complete, indexable HTML document', async () => {
  const sitemap = await read('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.ok(urls.length >= 15);
  assert.equal(new Set(urls).size, urls.length);
  const origin = urls[0], titles = new Set(), descriptions = new Set();
  for (const url of urls) {
    assert.ok(url.startsWith(origin), url);
    const html = await read(url.slice(origin.length) || 'index.html');
    assert.match(html, /<style>[^<]*\.header-inner\b/, url);
    assert.doesNotMatch(html, /<link rel="stylesheet"/, url);
    const bundle = html.match(/<script type="module"[^>]+src="\/(assets\/index-[\w-]+\.js)"/)?.[1];
    assert.ok(bundle && (await readFile(path.join(root, bundle))).length, url);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    for (const token of [/<!doctype\b/gi, /<html(?:\s|>)/gi, /<head(?:\s|>)/gi, /<h1(?:\s|>)/gi, /<\/html>/gi]) {
      assert.equal([...markup.matchAll(token)].length, 1, `${url}: ${token}`);
    }
    assert.equal(markup.match(/<link rel="canonical" href="([^"]+)"/)?.[1], url);
    assert.doesNotMatch(markup, /<meta name="robots" content="[^"]*noindex/i);
    const title = markup.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = markup.match(/<meta name="description" content="([^"]+)"/)?.[1];
    const keywords = markup.match(/<meta name="keywords" content="([^"]+)"/)?.[1];
    assert.match(keywords, /Соколин.+ Гор.+, .+Измайлово, .+Гольяново$/, url);
    assert.doesNotMatch(markup.split('<body')[1], /Измайлов|Гольянов/i, url);
    assert.ok(title && !titles.has(title), url);
    assert.ok(description && !descriptions.has(description), url);
    titles.add(title); descriptions.add(description);
  }
  const robots = await read('robots.txt');
  assert.ok(robots.includes(`Sitemap: ${origin}sitemap.xml`));
  assert.ok(robots.includes('Clean-param: q /prices.html'));
  assert.match(await read('404.html'), /name="robots" content="noindex"/);
  assert.match(await read('yandex_92a4c3b43cfeaaa8.html'), /Verification: 92a4c3b43cfeaaa8/);
  for (const route of ['tehnicheskoe-obsluzhivanie', 'diagnostika-avtomobilya']) {
    assert.ok(urls.includes(`${origin}uslugi/${route}.html`));
    assert.ok((await read('index.html')).includes(`href="/uslugi/${route}.html"`));
  }
});

test('home symptoms offer consultation dialogs without navigating to a service', async () => {
  const block = (await read('index.html')).match(/<section class="symptom-shortcuts"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(block);
  assert.equal([...block.matchAll(/<button\b[^>]*aria-haspopup="dialog"/g)].length, 4);
  assert.doesNotMatch(block, /<a\b/);
});

test('each page has a complete static link preview before CSS and a distinct 1200 × 630 JPEG', async () => {
  const urls = [...(await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const origin = urls[0];
  const files = urls.map(url => url.slice(origin.length) || 'index.html');
  files.push('privacy.html', 'personal-data-consent.html', '404.html');
  const images = [], titles = new Set(), descriptions = new Set();
  for (const file of files) {
    const head = (await read(file)).split('</head>')[0];
    const tags = [...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)];
    const meta = key => {
      const values = tags.filter(([, name]) => name === key);
      assert.equal(values.length, 1, `${file}: ${key}`);
      assert.ok(values[0].index < head.search(/<(?:style|script)\b/), `${file}: late ${key}`);
      return values[0][2];
    };
    const title = meta('og:title'), description = meta('og:description');
    assert.ok(!titles.has(title) && !descriptions.has(description), file);
    titles.add(title);
    descriptions.add(description);
    assert.equal(title, head.match(/<title>([^<]+)<\/title>/)?.[1]);
    assert.equal(description, meta('description'));
    assert.doesNotMatch(description, /undefined|\{price\}/);
    assert.equal(meta('og:url'), new URL(file === 'index.html' ? '' : file, origin).href);
    assert.equal(meta('og:locale'), 'ru_RU');
    assert.equal(meta('og:site_name'), 'Big One Garage');
    assert.equal(meta('og:type'), 'website');
    assert.equal(meta('twitter:card'), 'summary_large_image');
    for (const name of ['title', 'description', 'image', 'image:alt']) {
      assert.equal(meta('twitter:' + name), meta('og:' + name), file);
    }
    const asset = 'assets/share/' + path.basename(file, '.html') + '.jpg';
    assert.equal(meta('og:image'), new URL(asset, origin).href);
    if (origin.startsWith('https://')) assert.equal(meta('og:image:secure_url'), meta('og:image'));
    assert.ok(Buffer.byteLength(head.slice(0, head.indexOf('property="og:image"'))) < 2048, file);
    assert.equal(meta('og:image:type'), 'image/jpeg');
    assert.equal(meta('og:image:width'), '1200');
    assert.equal(meta('og:image:height'), '630');
    const jpeg = await readFile(path.join(root, asset));
    assert.equal(jpeg.readUInt16BE(0), 0xffd8, asset);
    const frame = jpeg.toString('latin1').search(/\xff[\xc0\xc2]/);
    assert.ok(frame > 0 && jpeg.readUInt16BE(frame + 5) === 630 && jpeg.readUInt16BE(frame + 7) === 1200, asset);
    assert.ok(!images.some(other => other.equals(jpeg)), asset);
    images.push(jpeg);
  }
});

test('home service rows have six different lazy thumbnails and link to their prices', async () => {
  const html = await read('index.html');
  const cards = [...html.matchAll(/<a class="service-card" href="\/(uslugi\/[^"]+)"[^>]*>(.*?)<\/a>/gs)];
  assert.equal(cards.length, 6);
  const photos = new Set();
  for (const [, route, card] of cards) {
    const file = card.match(/<img src="\/(assets\/[^"]+\.webp)"[^>]*loading="lazy"/)?.[1];
    assert.ok(file && !photos.has(file), route);
    photos.add(file);
    assert.ok((await readFile(path.join(root, file))).length, route);
    assert.match(card, /class="home-service-price"/, route);
    assert.match(await read(route), /id="direction-prices"/, route);
  }
});

test('the home page has a silent workshop loop, poster and separate mobile video', async () => {
  const home = await read('index.html');
  const video = home.match(/<video\b[^>]*>[\s\S]*?<\/video>/)?.[0];
  assert.ok(video);
  for (const attribute of ['muted', 'loop', 'playsinline']) assert.ok(video.toLowerCase().includes(attribute));
  assert.match(video, /preload="none"/);
  const poster = video.match(/poster="\/(assets\/[^"]+\.webp)"/)?.[1];
  assert.ok(poster && (await readFile(path.join(root, poster))).length);
  const sources = [...video.matchAll(/<source[^>]*src="\/(assets\/[^"]+\.mp4)"/g)];
  assert.equal(sources.length, 2);
  assert.match(sources[0][0], /media="\(max-width:/);
  const [small, large] = await Promise.all(sources.map(([, file]) => readFile(path.join(root, file))));
  assert.ok(small.length > 0 && small.length < large.length && large.length < 2 * 1024 * 1024);
  for (const route of ['prices.html', ...bodywork.map(item => item.route)]) {
    assert.doesNotMatch(await read(route), /<video\b|\.mp4"/);
  }
});

test('bodywork pages use workshop photos, lighter thumbnails and their own share images', async () => {
  const home = await read('index.html');
  assert.match(home, /<h2 id="guide-heading">Кузовные работы<\/h2>/);
  const catalog = await read('prices.html');
  const site = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const previews = new Set();
  for (const route of ['index.html', ...bodywork.map(item => item.route)]) {
    const html = await read(route);
    const preview = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(preview && !previews.has(preview), route);
    previews.add(preview);
    assert.ok(preview.startsWith(site), route);
    const file = preview.slice(site.length);
    assert.ok((await readFile(path.join(root, file))).length, file);
    if (route === 'index.html') continue;
    const photo = html.match(/class="direction-photo"><img src="\/(assets\/garage-[^"]+)\.webp"[^>]+alt="[^"]+"/)?.[1];
    assert.ok(photo, route);
    const thumb = `${photo}-thumb.webp`;
    for (const page of [home, catalog]) assert.ok(page.includes(`src="/${thumb}"`), thumb);
    assert.ok((await readFile(path.join(root, thumb))).length > 0, thumb);
  }
});

test('service pages have crawlable content, linked prices and a consultation button', async () => {
  const catalog = await read('prices.html');
  const home = await read('index.html');
  const routes = [...new Set([...catalog.matchAll(/href="\/(uslugi\/[a-z0-9-]+\.html)"/g)].map(match => match[1]))];
  assert.ok(routes.length >= 18);
  assert.equal([...catalog.matchAll(/class="catalog-service"/g)].length, routes.length);
  assert.equal([...catalog.matchAll(/class="service-starting-price"><strong>от /g)].length, routes.length);
  assert.doesNotMatch(catalog, /class="price-work"/);
  assert.doesNotMatch(catalog, /class="lead-form"/);
  assert.doesNotMatch(home, /class="lead-form"/);
  assert.match(home, /<summary>Сколько будет стоить ремонт\?/);
  assert.match(home, /"@type":"Question","name":"Сколько будет стоить ремонт\?"/);
  assert.ok(home.indexOf('id="prices"') < home.indexOf('id="promo"'));
  for (const route of routes) {
    const html = await read(route);
    assert.match(html, /class="direction-lead"/, route);
    const picker = html.match(/<section id="podbor"[\s\S]+?<\/section>/)?.[0];
    assert.ok(picker && html.indexOf(picker) < html.indexOf('id="direction-prices"'), route);
    assert.match(picker, /href="#direction-prices"/, route);
    assert.match(picker, /aria-pressed="true"/, route);
    assert.match(picker, /class="picker-quote"/, route);
    assert.match(html, /class="service-starting-price"><strong>от /, route);
    const photo = html.match(/<figure class="direction-photo"><img src="\/(assets\/[^"]+\.webp)"/);
    if (bodywork.some(item => item.route === route)) assert.match(html, /id="photo-estimate"/, route);
    assert.ok(photo, `${route} must have a service image`);
    assert.ok((await readFile(path.join(root, photo[1]))).length > 0, photo[1]);
    assert.doesNotMatch(html, /Иллюстрация к услуге/, route);
    assert.match(html, /href="#direction-prices"/, route);
    assert.match(html, /id="direction-prices"/, route);
    assert.match(html, /Консультация/, route);
    assert.match(html, /"@type":"Service"/, route);
    assert.doesNotMatch(html, /class="lead-form"/, route);
    const related = [...html.matchAll(/href="\/(uslugi\/[a-z0-9-]+\.html)"/g)];
    assert.ok(related.length >= 2, route);
    for (const [, target] of related) assert.ok(routes.includes(target), `${route} → ${target}`);
  }
});

test('service metadata matches visible starting prices, headings and incoming service links', async () => {
  const sitemap = await read('sitemap.xml');
  const routes = [...sitemap.matchAll(/<loc>[^<]+\/(uslugi\/[a-z0-9-]+\.html)<\/loc>/g)].map(m => m[1]);
  assert.equal(routes.length, 19);
  const linked = new Set();
  const headings = new Set();
  for (const route of routes) {
    const html = (await read(route)).replace(/\s+/g, ' ');
    const heading = html.match(/<h1>([^<]+)<\/h1>/)?.[1];
    const price = html.match(/class="service-starting-price"><strong>([^<]+)<\/strong>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(heading && !headings.has(heading), route);
    headings.add(heading);
    assert.ok(price && description?.includes(price), route);
    assert.ok(html.includes(`property="og:description" content="${description}"`), route);
    assert.doesNotMatch(html, /<h2>Работы и цены<\/h2>|\{price\}/);
    assert.match(html, /<section id="direction-prices"><h2>[^<]+<\/h2>/);
    const related = html.match(/<nav class="other-directions".*?<\/nav>/)?.[0];
    for (const [, target] of related.matchAll(/href="\/(uslugi\/[^"]+\.html)"/g)) {
      assert.notEqual(target, route);
      linked.add(target);
    }
  }
  assert.deepEqual(linked, new Set(routes));
});

test('home highlights welding and maintenance, with painting in the service list', async () => {
  const home = (await read('index.html')).replaceAll('<!-- -->', '').replace(/\s+/g, ' ');
  const featured = home.match(/<nav class="featured-services".*?<\/nav>/)?.[0];
  assert.ok(featured);
  const links = [...featured.matchAll(/<a href="\/uslugi\/([^"]+)\.html">(.*?)<\/a>/g)];
  assert.deepEqual(links.map(match => match[1]), ['svarochnye-raboty', 'tehnicheskoe-obsluzhivanie']);
  const maintenance = links[1][2];
  assert.match(maintenance, /service-maintenance\.webp/);
  assert.match(maintenance, /<h2>Техническое обслуживание/);
  assert.match(maintenance, /Базовое ТО<strong>от 2 000 ₽<\/strong>/);
  assert.match(maintenance, /Замена масла и фильтров/);
  const services = home.match(/<div class="service-grid">.*?<\/section>/)?.[0];
  assert.ok(services);
  assert.doesNotMatch(services, /tehnicheskoe-obsluzhivanie|svarochnye-raboty/);
  assert.equal(services.match(/href="\/uslugi\/pokraska-avtomobilya\.html"/g)?.length, 1);
  for (const [, slug, card] of links) {
    const prices = [...card.matchAll(/<strong>([^<]+)<\/strong>/g)];
    assert.equal(prices.length, slug === 'svarochnye-raboty' ? 2 : 1);
    const page = (await read(`uslugi/${slug}.html`)).replace(/\s+/g, ' ');
    for (const [, price] of prices) assert.ok(page.includes(`<strong>${price}</strong>`), slug);
  }
});

test('bodywork prices, questions and links agree across the home page, catalog and search markup', async () => {
  const clean = text => text.replaceAll('<!-- -->', '').replace(/\s+/g, ' ');
  const home = clean(await read('index.html'));
  const catalog = clean(await read('prices.html'));
  const sitemap = await read('sitemap.xml');
  for (const { route, start, count, faqCount } of bodywork) {
    const html = clean(await read(route));
    const content = html.match(/<main\b.*?<\/main>/)[0];
    const link = `href="/${route}"`;
    assert.ok(sitemap.includes(`/${route}</loc>`));
    const examples = home.split(link)[1].split('</a>')[0];
    assert.ok(examples.includes(`<strong>${start}</strong>`));
    const startingPrice = `class="service-starting-price"><strong>${start}</strong>`;
    assert.ok(catalog.split(link)[1].split('</a>')[0].includes(startingPrice));
    assert.ok(content.includes(startingPrice));
    assert.ok(content.includes(`href="/${bodywork.find(other => other.route !== route).route}"`));
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    const offers = ld.find(item => item['@type'] === 'Service').hasOfferCatalog.itemListElement;
    const rows = [...content.matchAll(/class="price-work"[^>]*><span>([^<]+)<\/span><strong>от ([\d ]+) ₽<\/strong>/g)];
    assert.equal(rows.length, count);
    assert.equal(offers.length, count);
    rows.forEach(([, name, price], index) => {
      const { itemOffered, priceSpecification } = offers[index];
      assert.ok(itemOffered.name.endsWith(name), name);
      assert.equal(priceSpecification.priceCurrency, 'RUB');
      assert.equal(priceSpecification.minPrice, Number(price.replaceAll(' ', '')), name);
    });
    const questions = ld.find(item => item['@type'] === 'FAQPage').mainEntity;
    assert.equal(questions.length, faqCount);
    if (route.includes('svarochnye-raboty')) {
      assert.match(content, /<h1>Сварка кузова автомобиля<\/h1>/);
      for (const anchor of ['porogi', 'dnishche', 'arki', 'podramnik']) {
        assert.ok(content.includes(`href="#${anchor}"`) && content.includes(`id="${anchor}"`));
      }
      for (const [name, question] of [['Замена обоих наружных порогов', 0], ['Замена одного наружного порога', 0], ['Сварка участка днища до 20 × 20 см', 2]]) {
        const price = rows.find(([, work]) => work === name)?.[2];
        assert.ok(price && questions[question].acceptedAnswer.text.includes('от ' + price + ' ₽'), name);
      }
      for (const [source, anchor] of [['antikor', 'dnishche'], ['pokraska-avtomobilya', 'arki']]) {
        const sourceHtml = await read(`uslugi/${source}.html`);
        assert.ok(sourceHtml.includes(`href="/${route}#${anchor}"`));
      }
    }
    for (const question of questions) {
      assert.ok(content.includes(`<summary>${question.name}`));
      assert.ok(content.includes(`<p>${question.acceptedAnswer.text}</p>`));
    }
  }
});

test('legal documents are noindex, absent from sitemap, with photo credits only in the policy', async () => {
  const sitemap = await read('sitemap.xml');
  for (const route of ['privacy.html', 'personal-data-consent.html']) {
    const html = await read(route);
    const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0];
    assert.match(head, /<meta name="robots" content="noindex, follow">/);
    assert.ok(!sitemap.includes(route));
    assert.ok(!(await read('robots.txt')).includes(`Disallow: /${route}`));
    assert.match(html, /<h1>/);
  }
  const privacy = await read('privacy.html');
  assert.match(privacy, /id="photo-credits-title">Источники фотографий/);
  assert.match(privacy, /Снимки кадрированы под страницы услуг/);
  assert.match(privacy, /creativecommons.org/);
  for (const route of ['index.html', 'prices.html', 'uslugi/remont-dvigatelya.html', 'personal-data-consent.html']) {
    const html = await read(route);
    assert.doesNotMatch(html, /Источники фотографий/);
    assert.match(html, /href="\/privacy.html"/);
    assert.match(html, /href="\/personal-data-consent.html"/);
  }
});
