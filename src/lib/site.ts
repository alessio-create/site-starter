// Validates src/content/site.ts once and exposes small helpers every page shares.
import { z } from 'astro/zod';
import type { ImageMetadata } from 'astro';
import raw from '../content/site.ts';
import { siteSchema, TO_VERIFY, type Service } from '../content/schema.ts';
import { resolveTheme } from './theme.mjs';

const parsed = siteSchema.safeParse(raw);
if (!parsed.success) {
  throw new Error(`src/content/site.ts does not match the schema:\n${z.prettifyError(parsed.error)}`);
}
export const site = parsed.data;
export { TO_VERIFY };

// SITE_THEME lets scripts/screenshots.mjs build every theme without editing the content file.
const themeName = import.meta.env.SITE_THEME || site.theme;
export const theme = resolveTheme(themeName, site.accent);
const failing = theme.checks.filter((c) => !c.pass);
if (failing.length) {
  throw new Error(
    'Theme colours fail WCAG AA contrast:\n' +
      failing.map((c) => `  ${c.fg} on ${c.bg}: ${c.ratio}:1, needs ${c.min}:1 (${c.note})`).join('\n') +
      '\nPick a darker or lighter accent in src/content/site.ts.',
  );
}

// Images referenced by file name in site.ts, resolved from src/assets.
const images = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{jpg,jpeg,png,webp,avif}', { eager: true });
export function img(src: string): ImageMetadata {
  const found = images[`../assets/${src}`];
  if (!found) throw new Error(`Image "${src}" not found in src/assets (referenced in src/content/site.ts)`);
  return found.default;
}

export const abs = (path: string) => new URL(path, site.url + '/').href;
export const telHref = (phone: string) => 'tel:' + phone.replace(/[^\d+]/g, '').replace(/^(?=\d{10}$)/, '+1');

const { address: a } = site.contact;
export const addressLine = `${a.street}, ${a.locality}, ${a.region} ${a.postalCode}`;
export const mapUrl =
  site.contact.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.business.name}, ${addressLine}`)}`;

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const dayName = (d: string) =>
  new Intl.DateTimeFormat(site.lang, { weekday: 'long' }).format(new Date(Date.UTC(2024, 0, 1 + weekdays.indexOf(d))));
const timeLabel = (t: string) =>
  new Intl.DateTimeFormat(site.lang, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(
    new Date(`2024-01-01T${t}:00Z`),
  );

/** "Monday to Thursday" for a consecutive run, "Monday, Wednesday" otherwise. */
export function daysLabel(days: string[]) {
  const idx = days.map((d) => weekdays.indexOf(d));
  const consecutive = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (days.length > 2 && consecutive) return `${dayName(days[0])} to ${dayName(days[days.length - 1])}`;
  return days.map(dayName).join(', ');
}
export const hoursRows = site.contact.hours.map((h) => ({
  days: daysLabel(h.days),
  time: `${timeLabel(h.opens)} to ${timeLabel(h.closes)}`,
}));

const money = new Intl.NumberFormat(site.lang + '-' + site.contact.address.country, {
  style: 'currency',
  currency: site.currency,
  maximumFractionDigits: 0,
});
export function priceLabel(p: Service['price']) {
  if (p === TO_VERIFY) return `Price ${TO_VERIFY}`;
  if ('note' in p) return p.note;
  return `${p.from ? 'From ' : ''}${money.format(p.amount)}${p.unit ? ' ' + p.unit : ''}`;
}

export const bookHref = site.contact.bookingUrl ?? '/contact/';
export const hasAreaPages = site.areas.pages && site.areas.list.length > 0;

export const nav = [
  { href: '/services/', label: 'Services' },
  ...(hasAreaPages ? [{ href: '/areas/', label: 'Areas' }] : []),
  { href: '/about/', label: 'About' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/contact/', label: 'Contact' },
];

/** Trim text to a meta description length on a word boundary. */
export const clip = (t: string, n = 160) => (t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
