// Offline artwork export. The JPEGs are checked in, so deployment never needs a browser.
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { cards } from './share-cards.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url);
const output = fileURLToPath(new URL('public/assets/share/', root));
const temp = mkdtempSync(path.join(tmpdir(), 'garage-share-'));
const browser = await chromium.launch();
try {
  mkdirSync(output, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const template = path.join(temp, 'card.html');
  writeFileSync(template, `<!doctype html><html lang="ru"><meta charset="utf-8">
    <base href="${root.href}">
    <link rel="stylesheet" href="node_modules/@fontsource-variable/golos-text/index.css">
    <style>
      body { margin:0; background:#161715; color:#faf8f3; font-family:"Golos Text Variable"; }
      main { position:relative; height:630px; isolation:isolate; }
      .photo { position:absolute; top:0; right:0; width:800px; height:100%; object-fit:cover; z-index:-2; }
      main::before { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg,#161715 34%,#161715de 43%,#16171500 71%); }
      .logo { position:absolute; top:53px; left:60px; width:205px; }
      h1 { position:absolute; top:342px; left:62px; transform:translateY(-50%); margin:0;
           font-size:86px; line-height:1.02; font-weight:680; letter-spacing:-.043em; white-space:pre; }
      footer { display:flex; align-items:center; gap:12px; position:absolute; left:60px; bottom:58px;
               font-size:31px; font-weight:500; letter-spacing:-.02em; color:#e2e0d8; }
    </style>
    <main><img class="photo"><img class="logo" src="public/assets/big-one-garage-logo.webp"><h1></h1>
      <footer><svg width="33" height="36" fill="none" stroke="#ff5a47" stroke-width="2.8" viewBox="0 0 32 32">
      <path d="M27 13c0 8-11 17-11 17S5 21 5 13a11 11 0 0 1 22 0Z"/><circle cx="16" cy="13" r="4"/></svg>
      Москва, Соколиная Гора</footer>
    </main></html>`);
  await page.goto(pathToFileURL(template).href);
  for (const [key, card] of Object.entries(cards)) {
    await page.evaluate(async ({ heading, file }) => {
      const title = document.querySelector('h1');
      title.textContent = heading;
      title.style.fontSize = '';
      const image = document.querySelector('.photo');
      image.src = 'public/assets/' + file;
      await Promise.all(Array.from(document.images, img => img.decode()));
      await document.fonts.ready;
      if (title.offsetWidth > 610) title.style.fontSize = Math.floor(86 * 610 / title.offsetWidth) + 'px';
    }, card);
    await page.screenshot({ path: path.join(output, key + '.jpg'), type: 'jpeg', quality: 88 });
  }
  console.log('Exported ' + Object.keys(cards).length + ' share cards.');
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
