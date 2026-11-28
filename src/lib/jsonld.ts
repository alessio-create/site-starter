// JSON-LD generated from the content file. The same business node goes on every page so NAP stays identical.
import { site, abs, telHref, TO_VERIFY } from './site.ts';
import type { Service } from '../content/schema.ts';

const known = (v?: string) => (v && !v.includes(TO_VERIFY) ? v : undefined);
const days = (d: string[]) => d.map((x) => `https://schema.org/${x}`);
export const businessId = abs('/#business');

export function business() {
  const { business: b, contact: c, legal } = site;
  return {
    '@type': b.schemaType,
    '@id': businessId,
    name: b.name,
    legalName: known(legal.entityName),
    description: b.description,
    url: abs('/'),
    image: abs('/og.png'),
    telephone: telHref(c.phone).slice(4),
    email: known(c.email),
    priceRange: b.priceRange,
    foundingDate: typeof b.founded === 'number' ? String(b.founded) : undefined,
    vatID: known(legal.vatId),
    address: {
      '@type': 'PostalAddress',
      streetAddress: c.address.street,
      addressLocality: c.address.locality,
      addressRegion: c.address.region,
      postalCode: c.address.postalCode,
      addressCountry: c.address.country,
    },
    geo: c.geo && { '@type': 'GeoCoordinates', latitude: c.geo.lat, longitude: c.geo.lng },
    openingHoursSpecification: c.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days(h.days),
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [c.address.locality, ...site.areas.list.map((a) => a.name)].map((name) => ({ '@type': 'Place', name })),
    sameAs: site.social.length ? site.social.map((s) => s.url) : undefined,
    // No aggregateRating or review here on purpose: Google treats self-published ratings as self-serving
    // and ignores or penalises them. Reviews are shown on the page with their source instead.
  };
}

export function service(s: Service) {
  const p = s.price;
  return {
    '@type': 'Service',
    '@id': abs(`/services/${s.slug}/#service`),
    name: s.name,
    description: s.short,
    serviceType: s.name,
    url: abs(`/services/${s.slug}/`),
    provider: { '@id': businessId },
    areaServed: site.contact.address.locality,
    offers:
      typeof p === 'object' && 'amount' in p
        ? {
            '@type': 'Offer',
            priceCurrency: site.currency,
            ...(p.from
              ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: p.amount, priceCurrency: site.currency } }
              : { price: p.amount }),
          }
        : undefined,
  };
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: abs(t.path),
    })),
  };
}

export function website() {
  return { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: site.business.name, inLanguage: site.lang };
}
