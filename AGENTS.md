# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Big One website decisions

- Separate portable public website, no CRM code or database dependencies.
- User selected the first editorial concept, dark charcoal background and smaller hero typography.
- Reference: exec-b907daa2-06d8-4cca-9f26-304b61681171.png.
- Local-only delivery; user publishes through Git. Initial base path /big-site/, configurable to /.
- Leads go to the service email thebigonegarage@bk.ru via server SMTP, never simulated success.
- Reviews use Yandex organization 152908357603 with original-source link. Show a dark carousel of attributed review summaries on the home page, with three cards on desktop and a link to all Yandex Maps reviews.
- On the home page, highlight «Сварка кузова» and «Техническое обслуживание» directly below the hero. Place «Покраска автомобиля» in the regular «Услуги и цены» list and keep it in the interactive bodywork guide. Show the basic maintenance price and a short description from the catalog.
- Use real photographs only for new content. Prefer the owner's workshop stills in the home page links, service catalog, service pages and share previews. Keep the workshop photo in «Как проходит ремонт». The current paint page shows work at the bumper and wheel arch. Replace that picture when a photo of the actual paintwork is available.
- The home page uses the owner's welding footage as a muted, looping background. Keep the pause control, the still poster for reduced motion or data saving, and both welding price examples from services.json. Welding starts at 2 500 ₽ for a small sill patch. Other bodywork prices follow the owner's Avito listings.

- Emphasize service for all vehicle makes, models and years; use symptom-based entry points and plain-language explanations before the detailed price list.

- Primary CTA is «Консультация», with a no-obligation explanation. Use «Проконсультироваться» for «Не знаю, что случилось» and the help flow; do not claim consultation is free without confirmation.

- 2026-10-20: mobile-first redesign (dark base kept, rounded cards, red gradient accents, bottom-sheet dialogs, compact problem tiles, price directions as accordions, sticky search and direction chips on the price page). Photos served as responsive WebP/JPEG (<name>-720 and full size). (The frozen first version big-site2 was removed on 2026-11-16.)

- 2026-10-22: one location, not a chain — do not copy network features (station choice, app, cabinet). Keep the page calm: the owner found it too wordy. First screen stays simple (location, heading, short intro, «Консультация» + «Услуги и цены», address with open status, and phone in the header) — no forms or chips there. Cards carry a title and a price or one short line, no paragraphs of small text. «Частые работы» take prices from services.json by name; the full form asks «Когда удобно приехать?». Map replaced the entrance photo in contacts. Hours, WhatsApp and VK come from the 2GIS card. Use the owner-provided MAX profile for chat links alongside WhatsApp. CRM booking integration comes later.
- 2026-10-22 SEO: pages are prerendered at build (`src/entry-server.jsx` + `scripts/prerender.mjs`, then hydrated in `main.jsx`): home, prices.html and one page per price direction at `uslugi/<slug>.html` (headings, titles and descriptions in `src/seo.js`, texts only list works that are in the price list). Render must stay deterministic: anything time- or URL-dependent is set in an effect. sitemap.xml, robots.txt, canonical and JSON-LD (AutoRepair, FAQPage, OfferCatalog, BreadcrumbList) are generated from `site.json → siteUrl`; the domain will change, so never hard-code addresses.
- 2026-11-16 portability: the site is self-contained and may move to any host. Leads go straight to the CRM «Заявки» (`site.json → leadsUrl`, CRM `POST /api/leads/site`, any origin allowed by default); with `leadsUrl: null` they go to the optional Node mail server in `server/`. Never import CRM code; the only link to the CRM is that URL.

- Mobile layout uses readable text, quiet separators and clear actions for prices and contact. Prefer plain lists over repeated card grids, and keep decorative labels and effects out of the reading flow.

- Verify what a photograph shows and its reuse terms. Use the actual workshop photos where they fit and keep third-party photo credits in the privacy policy (privacy.html), including author, source, license links and the cropping notice. Policy and consent pages stay accessible but use noindex and are excluded from sitemap.xml. Service page images have no visible caption.

- Use the service logo from Big One CRM and align the header with the shared content width. Prefer warm graphite, a single red accent, shop photos, and simple dividers.

- Keep /prices.html as a service directory. Keep the illustrated service cards in the catalog. Each card has a thumbnail, a short description, a starting price drawn from the price list, and a link to the service page. Keep the full price list on the individual service pages.

- 2026-11-27 UX refinement: avoid generic AI landing-page patterns (repeated oversized image grids, decorative badges, vague expertise claims). Keep the existing graphite/red identity. Home services use compact rows with prices and the exact work each starting price covers. Consultation opens direct phone/messenger choices plus an optional callback form; vehicle details required by the lead API remain required. Optional plate and visit time are disclosed separately. Service price lists are expanded by default.

- Use short names for repair categories throughout the site: «Двигатель», «Трансмиссия», «Подвеска», «Тормозная система», «Рулевое управление», «Выхлопная система», «Топливная система», «Отопление и охлаждение». Keep longer repair phrases as catalog search aliases and in SEO metadata where relevant.

- 2026-12-28: The owner wants a more distinctive, helpful site with animation and hover effects. Keep interactions useful on touch screens and keyboards, retain reduced-motion support and make the path from a repair question to an estimate clear.

- Keep the home hero about the full range of repairs and maintenance. Use «Кузовные работы» for the interactive body part selector on the home page because it covers both welding and painting. Preserve its interactions.
- Include a small, relevant photo from the catalog in each home service row to help visitors find the right service.
- Generate static Open Graph and Twitter Card metadata for every page. Use a distinct 1200 × 630 cover, page title and description, with service prices drawn from the price list.
- Make the four home symptom buttons stand out. Each opens the same consultation dialog as the hero, with the selected symptom carried into the callback form.
- Auto electrical service is a priority. Show plain-language symptoms and separately priced work. Keep Izmaylovo and Golyanovo alongside Sokolinaya Gora in search metadata only, with one workshop address.
- Use the official full-color WhatsApp and MAX marks for messenger buttons and footer links. Keep the originals in public/assets/whatsapp.svg (https://static.whatsapp.net/rsrc.php/y1/r/FJbTMJqMap7.svg) and public/assets/max.svg (Max colored.svg from https://st.max.ru/brandbook/max-colored.zip).
