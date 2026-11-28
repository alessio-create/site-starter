// The shape of src/content/site.ts. Every page, meta tag and JSON-LD block is generated from data that passes this schema.
import { z } from 'astro/zod';
import { themeNames } from '../lib/theme.mjs';

/** Put this anywhere a fact is unknown. `npm run check` lists every one left. */
export const TO_VERIFY = '[TO VERIFY]';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words joined by hyphens, like "back-pain"');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24 hour HH:MM, like "08:30"');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6 digit hex colour, like "#0F5FCC"');
const day = z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);

/** An image file in src/assets plus its alt text. Alt text is required: describe what the image shows. */
const image = z.object({
  src: text,
  alt: z.string().trim().min(5, 'Alt text is required: describe what the image shows'),
});

const faq = z.object({ q: text, a: text });
const step = z.object({ title: text, text: text });

/** A price you can stand behind, a note like "Free quote after a visit", or TO_VERIFY. Never guess. */
const price = z.union([
  z.literal(TO_VERIFY),
  z.object({ amount: z.number().positive(), from: z.boolean().default(false), unit: z.string().optional() }),
  z.object({ note: text }),
]);

const service = z.object({
  slug,
  name: text,
  /** One sentence for cards and meta descriptions. */
  short: text,
  description: z.array(text).min(1),
  forWho: z.array(text).min(1),
  process: z.array(step).min(1),
  price,
  duration: text.optional(),
  faq: z.array(faq).default([]),
  image: image.optional(),
});

/**
 * One page per area only if the page says something true and specific about that place.
 * Swap test: replace the area name with another town. If the page still reads fine, it is a doorway page.
 * `npm run check` runs this test across all area pages.
 */
const area = z.object({
  slug,
  name: text,
  intro: text,
  details: z.array(text).min(2, 'Give at least two specific, local facts per area (see the swap test)'),
  travel: text.optional(),
});

/** Real reviews only, copied from a public source, with that source and the date. Fake reviews are illegal in the EU and US. */
const review = z.object({
  author: text,
  text: text,
  rating: z.number().int().min(1).max(5).optional(),
  source: text,
  date: isoDate,
  url: z.string().url().optional(),
});

export const siteSchema = z.object({
  /** Production URL, no trailing slash. */
  url: z.string().url().refine((u) => !u.endsWith('/'), 'No trailing slash'),
  /** true = fictional demo: banner on every page, noindex, [TO VERIFY] is a warning not an error. */
  demo: z.boolean().default(false),
  theme: z.enum(themeNames as [string, ...string[]]),
  /** Optional brand colour. Contrast is checked at build and button text colour is picked for you. */
  accent: hex.optional(),
  lang: text,
  locale: text,
  currency: z.string().length(3),

  business: z.object({
    name: text,
    /** schema.org type: Physiotherapy, Dentist, MedicalClinic, Plumber, Electrician, HairSalon, LegalService, AccountingService, ProfessionalService, LocalBusiness... */
    schemaType: text,
    trade: text,
    tagline: text,
    description: text.max(160, 'Keep the description under 160 characters'),
    founded: z.union([z.number().int(), z.literal(TO_VERIFY)]).optional(),
    priceRange: text.optional(),
  }),

  contact: z.object({
    phone: text,
    email: z.union([z.email(), z.literal(TO_VERIFY)]),
    address: z.object({
      street: text,
      locality: text,
      region: text,
      postalCode: text,
      country: z.string().length(2, 'Two letter country code, like "US"'),
    }),
    geo: z.object({ lat: z.number(), lng: z.number() }).optional(),
    hours: z.array(z.object({ days: z.array(day).min(1), opens: time, closes: time })).min(1),
    hoursNote: text.optional(),
    bookingUrl: z.string().url().optional(),
    mapUrl: z.string().url().optional(),
  }),

  hero: z.object({ eyebrow: text, headline: text, subhead: text, image: image.optional() }),
  credentials: z.array(text).default([]),
  reviewSummary: z
    .object({ rating: z.number().min(1).max(5), count: z.number().int().positive(), source: text, url: z.string().url() })
    .optional(),
  reviews: z.array(review).default([]),
  services: z.array(service).min(1),
  process: z.array(step).default([]),
  areas: z.object({ pages: z.boolean().default(true), map: image.optional(), list: z.array(area).default([]) }),
  team: z
    .array(z.object({ name: text, role: text, bio: text, credentials: z.array(text).default([]), image: image.optional() }))
    .default([]),
  about: z.object({ headline: text, story: z.array(text).min(1), image: image.optional() }),
  faq: z.array(faq).default([]),
  cta: z.object({ headline: text, text: text }),
  /** Home page section headings. Defaults fit most businesses; rewrite them in your customers' words. */
  headings: z
    .object({
      services: text.default('What we help with'),
      process: text.default('How it works'),
      reviews: text.default('What clients say'),
      faq: text.default('Questions before you book'),
      areas: text.default('Where we work'),
    })
    .prefault({}),
  social: z.array(z.object({ label: text, url: z.string().url() })).default([]),
  legal: z.object({
    entityName: text,
    registration: text.optional(),
    vatId: text.optional(),
    /** Set once a lawyer has reviewed the Privacy and Cookie pages. Until then they carry a [TO VERIFY] banner. */
    policiesReviewedOn: isoDate.optional(),
  }),
});

export type SiteInput = z.input<typeof siteSchema>;
export type Site = z.output<typeof siteSchema>;
export type Service = Site['services'][number];
export type Area = Site['areas']['list'][number];
