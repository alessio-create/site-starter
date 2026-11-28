// npm run og: renders public/og.png (1200x630), the default social share image, from site.ts and the chosen theme.
// Run it again after changing the business name, tagline, phone or theme, then commit the PNG.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from './browser.mjs';
import { resolveTheme, themeCss } from '../src/lib/theme.mjs';
import site from '../src/content/site.ts';

const theme = resolveTheme(process.env.SITE_THEME || site.theme, site.accent);
// Fonts inlined as data URLs: a page set from a string cannot load local files.
const font = (pkg, file) =>
  'data:font/woff2;base64,' + readFileSync(resolve('node_modules/@fontsource-variable', pkg, 'files', file)).toString('base64');
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const b = site.business;
const a = site.contact.address;

const html = `<!doctype html><html><head><style>
@font-face{font-family:'Inter Variable';src:url(${font('inter', 'inter-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:'Space Grotesk Variable';src:url(${font('space-grotesk', 'space-grotesk-latin-wght-normal.woff2')});font-weight:300 700}
@font-face{font-family:'Source Serif 4 Variable';src:url(${font('source-serif-4', 'source-serif-4-latin-wght-normal.woff2')});font-weight:200 900}
@font-face{font-family:'Archivo Variable';src:url(${font('archivo', 'archivo-latin-wdth-normal.woff2')});font-weight:100 900;font-stretch:62% 125%}
${themeCss(theme)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:var(--bg);color:var(--ink);font-family:var(--font-body);padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;border-bottom:18px solid var(--accent)}
.eyebrow{font-size:24px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--link)}
h1{font-family:var(--font-heading);font-weight:var(--heading-weight);letter-spacing:var(--heading-tracking);text-transform:var(--heading-transform);font-stretch:var(--heading-stretch);font-size:96px;line-height:1;margin-top:20px}
p.tag{font-size:36px;color:var(--muted);margin-top:24px;max-width:24ch;line-height:1.25}
.foot{display:flex;justify-content:space-between;align-items:end;font-size:28px;font-weight:600}
.foot span:last-child{color:var(--muted);font-weight:500}
</style></head><body>
<div><p class="eyebrow">${esc(b.trade)}</p><h1>${esc(b.name)}</h1><p class="tag">${esc(b.tagline)}</p></div>
<div class="foot"><span>${esc(site.contact.phone)}</span><span>${esc(`${a.street}, ${a.locality}`)}</span></div>
</body></html>`;

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('public/og.png written');
