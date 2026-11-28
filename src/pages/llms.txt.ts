// llms.txt: a plain text summary for AI tools. Low priority: no major assistant has confirmed it reads this file.
// The pages and JSON-LD do the real work. It costs nothing, so it stays; delete this file if you prefer.
import type { APIRoute } from 'astro';
import { site, addressLine, hoursRows, priceLabel, hasAreaPages } from '../lib/site.ts';

export const GET: APIRoute = () => {
  const b = site.business;
  const lines = [
    `# ${b.name}`,
    '',
    `> ${b.description}`,
    '',
    `${b.trade} at ${addressLine}. Phone ${site.contact.phone}. Email ${site.contact.email}.`,
    `Hours: ${hoursRows.map((h) => `${h.days} ${h.time}`).join('; ')}.`,
    site.contact.bookingUrl ? `Book online: ${site.contact.bookingUrl}` : '',
    '',
    '## Services',
    ...site.services.map((s) => `- [${s.name}](${site.url}/services/${s.slug}/): ${s.short} ${priceLabel(s.price)}.`),
    ...(hasAreaPages
      ? ['', '## Areas served', ...site.areas.list.map((a) => `- [${a.name}](${site.url}/areas/${a.slug}/): ${a.intro}`)]
      : []),
    '',
    '## More',
    `- [About](${site.url}/about/)`,
    `- [FAQ](${site.url}/faq/)`,
    `- [Contact and opening hours](${site.url}/contact/)`,
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
