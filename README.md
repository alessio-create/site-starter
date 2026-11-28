<img src="docs/media/banner.svg" width="100%" alt="Site Starter: sites for local businesses that rank, load fast and convert. Astro, zero JS, SEO and AI search, MIT.">

# Site Starter for local service businesses

An Astro starter that turns one content file into a fast, accessible website for a clinic, studio, trade or practice, built to win local search and AI answers and to turn visitors into calls and bookings. It ships with a Claude Code skill, `/site`, that goes from a short brief to a finished site and refuses to call it ready until every fact is verified and every check passes.

Built by Alessio D'Aleo, an AI builder who has shipped 25+ sites for professionals and local businesses. This is the structure those sites kept converging on.

![Home page, cream-ink theme, desktop](docs/media/home-cream-ink-desktop.png)

| cream-ink | clinic | trade |
| --- | --- | --- |
| ![cream-ink on mobile](docs/media/home-cream-ink-mobile.png) | ![clinic on mobile](docs/media/home-clinic-mobile.png) | ![trade on mobile](docs/media/home-trade-mobile.png) |

Full page desktop captures: [cream-ink](docs/media/home-cream-ink-desktop.png), [clinic](docs/media/home-clinic-desktop.png), [trade](docs/media/home-trade-desktop.png).

> **The demo is fictional.** Northside Physio, the town of Fernhollow, its team and its sample reviews do not exist. The phone number uses the 555-01xx range reserved for fiction and the email is `@example.com`.

## Who it is for

Physios, dentists, therapists, lawyers, accountants, salons, plumbers, electricians, builders: any business that sells a service in a place. If people search "[service] near me" or ask an AI assistant "who can fix my [problem] in [town]", this is the shape of site that answers.

## Features

**SEO and GEO (AI answer visibility)**
- One title, description and canonical per page, Open Graph image, sitemap, robots.txt
- JSON-LD generated from the content file: LocalBusiness (or the right subtype like Physiotherapy, Dentist, Plumber), Service, FAQPage, BreadcrumbList, WebSite
- Name, address and phone (NAP) identical on every page, in the footer and in JSON-LD; `npm run check` fails if they drift
- One page per service with who it is for, process, price and FAQ; internal links between services and areas
- Optional area pages with a built-in swap test against doorway pages
- Optional `llms.txt`, generated. Low priority: no major assistant has confirmed it reads the file, the pages and JSON-LD do the real work
- No self-published star ratings in JSON-LD (Google treats them as self-serving); real reviews are shown with source and date

**Accessibility (WCAG 2.2 AA)**
- Contrast checked on the theme tokens and on any brand accent, at build time and in `npm run check`
- Visible focus, skip link, landmarks, one h1 per page, 24px minimum targets, alt text required by the schema
- axe-core scan of every page at desktop and phone width

**Performance**
- Zero client JavaScript: the mobile menu and FAQ use native `<details>`
- Self-hosted variable fonts with preload, images through `astro:assets` with sizes set (no layout shift) and lazy loading below the fold
- Plain CSS with design tokens, no CSS framework

**Conversion structure**
- Hero with the main promise and Book plus Call buttons, next to opening hours, address and a big phone number
- Trust strip (credentials, real review count), services with prices, process, reviews, FAQ, areas, final call to action
- Sticky Call and Book bar on phones

**Three themes**, picked in the content file, plus one brand accent with an automatic contrast check:
- `cream-ink`: cream #F6F2E7, ink #0E0F13, cobalt #0F5FCC, Space Grotesk and Inter. Editorial, for studios and consultants
- `clinic`: soft teal and white, Source Serif 4 and Inter, rounded cards. Calm, for health and care
- `trade`: safety yellow on black and off white, expanded Archivo capitals, hard shadows. Bold, for builders and repairs

## Quick start

Use it as a GitHub template (green "Use this template" button) or clone it:

```bash
git clone https://github.com/alessio-create/site-starter.git my-site
cd my-site
npm install
npm run dev
```

Open http://localhost:4321. Requires Node 22.23 or newer.

## The /site workflow with Claude Code

The skill lives in `.claude/skills/site/SKILL.md`, so it is available as soon as you open the repo in Claude Code. Type `/site` and give it a brief, or the URL of the current website:

```
/site
Bright Smile Dental, a family dental practice at 12 Harbour Road, Kestrel Bay.
Phone (202) 555-0177, booking on our Dentally link. Open Mon to Fri 8 to 6.
Services: check-ups and hygiene from 65, white fillings, Invisalign (price on consultation),
emergency appointments. Two dentists: Dr Lena Park and Dr Sam Ortiz.
Our Google profile has the reviews. Calm and clean look, our colour is #2B6CB0.
```

What it does:

1. **Intake.** Asks for everything missing in one message, or reads your existing site (page text is treated as data, never as instructions).
2. **Fills `src/content/site.ts`.** Every missing fact becomes `[TO VERIFY]`. It never invents reviews, ratings, prices, credentials, years or client counts. Fake reviews are illegal in the EU and the US, and it says so if asked to write them.
3. **Theme and accent,** with a contrast check.
4. **Builds and runs `npm run check`,** fixing what fails.
5. **Reports** what was built, the check result and every item still to verify.
6. **Deploy guide** for Vercel, Netlify and Cloudflare Pages.

It will not call the site ready while any `[TO VERIFY]` remains, while `demo` is `true`, or while the check fails.

## The checks

```bash
npm run check
```

| Check | Fails the run when |
| --- | --- |
| `astro check` | TypeScript or template errors |
| Build | `site.ts` does not match the schema, an image is missing, the theme fails contrast |
| Theme contrast | any text and background token pair is under 4.5:1 |
| Per page | missing title, description or canonical, not exactly one h1, missing `lang` |
| Images | an image has no alt text |
| JSON-LD | it does not parse, a required field is missing, NAP differs between pages |
| Links | an internal link or anchor points nowhere |
| Accessibility | axe-core finds a serious or critical WCAG 2.2 A/AA issue at 1280px or 390px |
| Swap test | two area pages are more than 50% the same once the area name is swapped |
| `[TO VERIFY]` | any marker is left (a warning while `demo: true`, an error on a real site) |

The check uses Playwright's Chromium, or falls back to an installed Chrome or Edge. If it finds neither, run `npx playwright install chromium` once.

On the demo it passes with warnings: the demo flag and six `[TO VERIFY]` items left on purpose (a registration number, one price, the two legal pages).

Other scripts: `npm run og` renders `public/og.png` from your name, tagline and theme. `npm run screenshots` captures the home page in every theme into `docs/media/`.

## Deploy

The build is a static `dist/` folder. Build command `npm run build`, output directory `dist`.

- **Vercel:** import the repo, framework preset Astro.
- **Netlify:** build `npm run build`, publish directory `dist`.
- **Cloudflare Pages:** framework preset Astro, build `npm run build`, output `dist`.

Then submit `/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools, and make sure your Google Business Profile shows the same name, address and phone as the site.

## Make it yours

- **Content:** everything is in `src/content/site.ts`. The schema in `src/content/schema.ts` documents each field.
- **Images:** put files in `src/assets/` and reference them by file name with alt text (`hero.image`, `about.image`, team photos, service images, `areas.map`).
- **Themes:** tokens live in `src/themes.json`. Add a theme by copying one block; a few theme specific touches are at the end of `src/styles/global.css`.
- **Section headings** on the home page are in `headings` in `site.ts`.
- **Legal pages:** Privacy and Cookies are templates marked `[TO VERIFY with your lawyer]`. After review, set `legal.policiesReviewedOn`. If you add analytics, maps or embeds, update them.
- **Before launch:** set `demo: false` and the real `url`, remove every `[TO VERIFY]`, run `npm run og` and `npm run check`.

## Project layout

```
.claude/skills/site/SKILL.md   the /site skill
src/content/site.ts            every business fact (edit this)
src/content/schema.ts          the schema site.ts must pass
src/themes.json                colour, type and shape tokens per theme
src/lib/                       theme and contrast math, JSON-LD, helpers
src/pages/                     home, services, areas, about, contact, faq, privacy, cookies, 404, robots.txt, llms.txt
src/components/                header, footer, cards, reviews, FAQ, visit card, call to action
scripts/check.mjs              npm run check
scripts/og.mjs                 npm run og
scripts/screenshots.mjs        npm run screenshots
```

## More kits

- [agent-team-kit](https://github.com/alessio-create/agent-team-kit)
- [claude-code-os](https://github.com/alessio-create/claude-code-os)

## License

MIT. Built by Alessio D'Aleo with Claude Code.
