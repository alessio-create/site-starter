// Builds the site once per theme and captures the home page at desktop (1440, full page) and mobile (390) widths.
// Output: docs/media/home-<theme>-desktop.png and home-<theme>-mobile.png
// Usage: npm run screenshots            (all themes)
//        npm run screenshots -- trade   (one theme)
import { execSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { serve } from './serve.mjs';
import { launch } from './browser.mjs';
import { themeNames } from '../src/lib/theme.mjs';

const themes = process.argv.slice(2).length ? process.argv.slice(2) : themeNames;
mkdirSync('docs/media', { recursive: true });
const browser = await launch();

for (const theme of themes) {
  const out = `dist-${theme}`;
  console.log(`Building ${theme}...`);
  execSync(`npx astro build --outDir ${out}`, { stdio: 'ignore', env: { ...process.env, SITE_THEME: theme } });
  const server = await serve(out);
  for (const [name, viewport, fullPage] of [
    ['desktop', { width: 1440, height: 900 }, true],
    ['mobile', { width: 390, height: 844 }, false],
  ]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: name === 'mobile' ? 2 : 1 });
    await page.goto(server.url + '/', { waitUntil: 'networkidle' });
    // Load lazy images too, so the full page capture has no blank frames.
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
      await document.fonts.ready;
    });
    const path = `docs/media/home-${theme}-${name}.png`;
    await page.screenshot({ path, fullPage });
    console.log(`  ${path}`);
    await page.close();
  }
  server.close();
  rmSync(out, { recursive: true, force: true });
}
await browser.close();
