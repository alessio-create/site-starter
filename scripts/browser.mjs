// Launch Playwright's Chromium, falling back to an installed Chrome or Edge so no browser download is required.
import { chromium } from 'playwright';

export async function launch() {
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try {
      return await chromium.launch(channel ? { channel } : {});
    } catch {}
  }
  throw new Error('No browser found. Run "npx playwright install chromium" once, then try again.');
}
