// npm run check: builds the site and verifies it is ready to ship.
// Fails (exit 1) on errors. Warnings are listed but do not fail.
// In demo mode (demo: true in site.ts) [TO VERIFY] items are warnings; on a real site they are errors.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { serve, resolveFile } from './serve.mjs';
import { launch } from './browser.mjs';
import { resolveTheme } from '../src/lib/theme.mjs';
import site from '../src/content/site.ts';

const DIST = 'dist';
const errors = [];
const warnings = [];
const err = (section, msg) => errors.push(`[${section}] ${msg}`);
const warn = (section, msg) => warnings.push(`[${section}] ${msg}`);
const step = (msg) => console.log(`\n> ${msg}`);

// 1. Types and templates
step('astro check');
try {
  execSync('npx astro check', { stdio: 'pipe' });
  console.log('  ok');
} catch (e) {
  console.log(e.stdout?.toString().slice(-3000));
  err('astro check', 'astro check reported errors (see above)');
}

// 2. Build
step('astro build');
try {
  execSync('npx astro build', { stdio: 'pipe' });
  console.log('  ok');
} catch (e) {
  console.log((e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? ''));
  console.error('\nBuild failed: nothing else can be checked.');
  process.exit(1);
}

// 3. Theme contrast, from the same code the layout uses
step(`theme contrast (${site.theme}${site.accent ? `, accent ${site.accent}` : ''})`);
for (const c of resolveTheme(site.theme, site.accent).checks) {
  console.log(`  ${c.pass ? 'ok  ' : 'FAIL'} ${c.fg} on ${c.bg}: ${c.ratio}:1 (needs ${c.min}:1, ${c.note})`);
  if (!c.pass) err('contrast', `${c.fg} on ${c.bg} is ${c.ratio}:1, needs ${c.min}:1`);
}

// 4. Site level files
step('site files');
for (const f of ['sitemap-index.xml', 'robots.txt', '404.html', 'og.png', 'llms.txt']) {
  if (!existsSync(join(DIST, f))) (f === 'llms.txt' ? warn : err)('files', `${f} missing from the build`);
}
if (!site.demo && /example\.(com|org|net)/.test(site.url)) err('config', `url in site.ts is still ${site.url}`);
console.log('  done');

// 5. Every page in the browser
const pages = (function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith('.html') ? [join(dir, d.name)] : [],
  );
})(DIST).map((file) => {
  const rel = relative(DIST, file).split(sep).join('/');
  return { file, path: '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '') };
});

step(`${pages.length} pages: SEO tags, headings, alt text, JSON-LD, links, accessibility (desktop + mobile)`);
const server = await serve(DIST);
const browser = await launch();
const context = await browser.newContext(); // axe-core needs pages from an explicit context
const links = new Map(); // url path -> first page that links to it
const toVerify = new Map(); // marker context -> pages
const areaTexts = [];
let napRef;
let axeScans = 0;
let axeRules = 0;

for (const { file, path } of pages) {
  const is404 = path === '/404';
  const page = await context.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(server.url + path);

  const info = await page.evaluate(() => {
    const meta = (sel) => document.querySelector(sel)?.getAttribute('content') ?? '';
    return {
      title: document.title.trim(),
      description: meta('meta[name="description"]').trim(),
      robots: meta('meta[name="robots"]'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang,
      images: [...document.images].map((i) => ({
        src: i.getAttribute('src'),
        alt: i.getAttribute('alt'),
        hidden: i.closest('[aria-hidden="true"]') !== null || i.getAttribute('role') === 'presentation',
        sized: i.hasAttribute('width') && i.hasAttribute('height'),
      })),
      jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      areaText: document.querySelector('[data-area-unique]')?.innerText ?? null,
      areaName: document.querySelector('[data-area-unique]')?.getAttribute('data-area-unique') ?? null,
    };
  });

  // SEO basics
  if (!info.title) err(path, 'missing <title>');
  else if (info.title.length > 65) warn(path, `title is ${info.title.length} characters, search results cut around 60`);
  if (!info.description) err(path, 'missing meta description');
  else if (info.description.length > 160) warn(path, `meta description is ${info.description.length} characters (aim for under 160)`);
  if (!is404 && info.canonical !== site.url + path) err(path, `canonical is "${info.canonical}", expected ${site.url + path}`);
  if (info.h1 !== 1) err(path, `has ${info.h1} <h1> elements, needs exactly 1`);
  if (!info.lang) err(path, 'missing <html lang>');
  if (!site.demo && !is404 && info.robots.includes('noindex')) err(path, 'is set to noindex');

  for (const img of info.images) {
    if (img.alt === null) err(path, `image without alt attribute: ${img.src}`);
    else if (!img.alt.trim() && !img.hidden) err(path, `image with empty alt that is not marked decorative: ${img.src}`);
    if (!img.sized) warn(path, `image without width/height (layout shift risk): ${img.src}`);
  }

  // JSON-LD
  if (!info.jsonld.length) err(path, 'no JSON-LD');
  for (const raw of info.jsonld) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      err(path, 'JSON-LD does not parse');
      continue;
    }
    const nodes = data['@graph'] ?? [data];
    const need = (node, keys) => {
      for (const k of keys) {
        const v = k.split('.').reduce((o, p) => o?.[p], node);
        if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) err(path, `JSON-LD ${node['@type']} missing ${k}`);
      }
    };
    const businesses = nodes.filter((n) => n.address);
    if (businesses.length !== 1) err(path, `expected one business node in JSON-LD, found ${businesses.length}`);
    for (const n of nodes) {
      if (n.address) {
        need(n, ['@id', 'name', 'url', 'telephone', 'address.streetAddress', 'address.addressLocality', 'address.addressCountry']);
        const nap = JSON.stringify([n.name, n.telephone, n.address]);
        napRef ??= nap;
        if (nap !== napRef) err(path, 'business name, address or phone differs from other pages (NAP must be identical)');
      } else if (n['@type'] === 'Service') need(n, ['name', 'provider', 'url']);
      else if (n['@type'] === 'FAQPage') {
        need(n, ['mainEntity']);
        for (const q of n.mainEntity ?? []) need(q, ['name', 'acceptedAnswer.text']);
      } else if (n['@type'] === 'BreadcrumbList') {
        need(n, ['itemListElement']);
        for (const li of n.itemListElement ?? []) need(li, ['position', 'name', 'item']);
      } else if (n['@type'] === 'WebSite') need(n, ['name', 'url']);
    }
  }

  // Links: collect internal ones, check fragments on this page now
  for (const href of info.hrefs) {
    if (/^(mailto|tel):/.test(href)) continue;
    if (href.startsWith('#')) {
      if (!info.ids.includes(href.slice(1))) err(path, `link to missing anchor ${href}`);
      continue;
    }
    const url = new URL(href, server.url + path);
    if (url.origin !== server.url) continue;
    if (!links.has(url.pathname)) links.set(url.pathname, path);
  }

  // [TO VERIFY] markers anywhere in the HTML, with a little context
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/\[TO VERIFY[^\]]*\]/g)) {
    const before = html.slice(Math.max(0, m.index - 160), m.index).replace(/^[^<]*>/, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const ctx = `${before.split(' ').slice(-6).join(' ')} ${m[0]}`.trim();
    if (!toVerify.has(ctx)) toVerify.set(ctx, []);
    toVerify.get(ctx).push(path);
  }

  if (info.areaText) areaTexts.push({ path, name: info.areaName, text: info.areaText });

  // Accessibility: axe-core, WCAG 2.2 A and AA, at desktop and phone widths
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    axeScans++;
    axeRules += res.passes.length;
    for (const v of res.violations) {
      const where = v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ');
      const msg = `axe ${v.impact} at ${width}px: ${v.id} (${v.help}) on ${where}`;
      (v.impact === 'serious' || v.impact === 'critical' ? err : warn)(path, msg);
    }
  }
  await page.close();
}
await browser.close();
server.close();
console.log(`  axe: ${axeScans} scans, ${axeRules} rule passes in total`);

// Broken internal links
step(`${links.size} internal link targets`);
for (const [target, from] of links) {
  if (!(await resolveFile(DIST, target))) err('links', `${target} (linked from ${from}) does not exist`);
}
console.log('  done');

// Swap test: area pages must not be the same text with a different place name
step(`swap test on ${areaTexts.length} area pages`);
const shingles = (t) => {
  const w = t.toLowerCase().split(/\W+/).filter(Boolean);
  return new Set(w.map((_, i) => w.slice(i, i + 3).join(' ')).slice(0, Math.max(1, w.length - 2)));
};
const norm = areaTexts.map((a) => ({ ...a, set: shingles(a.text.replaceAll(a.name, 'AREA')) }));
for (let i = 0; i < norm.length; i++)
  for (let j = i + 1; j < norm.length; j++) {
    const [a, b] = [norm[i].set, norm[j].set];
    const shared = [...a].filter((x) => b.has(x)).length;
    const sim = shared / (a.size + b.size - shared);
    if (sim > 0.5)
      err('swap test', `${norm[i].path} and ${norm[j].path} are ${Math.round(sim * 100)}% the same once the area name is swapped: doorway page risk`);
  }
console.log('  done');

// [TO VERIFY] report
step(`[TO VERIFY] items: ${toVerify.size}`);
for (const [ctx, where] of toVerify) {
  const line = `${ctx}  (${where.length > 3 ? `${where.length} pages` : where.join(', ')})`;
  console.log('  - ' + line);
  (site.demo ? warn : err)('to verify', line);
}

// Summary
console.log('\n' + '='.repeat(60));
if (site.demo) {
  warnings.unshift('[demo] demo: true in site.ts: every page is noindex and shows the demo banner. Not ready to ship.');
}
if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length})`);
  for (const w of warnings) console.log('  ' + w);
}
if (errors.length) {
  console.log(`\nERRORS (${errors.length})`);
  for (const e of errors) console.log('  ' + e);
  console.log(`\nFAIL: ${errors.length} errors, ${warnings.length} warnings across ${pages.length} pages.`);
  process.exit(1);
}
console.log(`\nPASS: ${pages.length} pages, 0 errors, ${warnings.length} warnings.`);
if (site.demo || toVerify.size) console.log('Not ready to ship yet: resolve the warnings above and set demo: false.');
