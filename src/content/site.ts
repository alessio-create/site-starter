// Every business fact lives here. Pages, meta tags, JSON-LD, sitemap and llms.txt are generated from this file.
// Unknown fact? Write '[TO VERIFY]' (or leave the optional field out). Never invent reviews, ratings, prices,
// credentials, years or client counts. `npm run check` lists every [TO VERIFY] left.
//
// THIS DEMO IS FICTIONAL: Northside Physio and the town of Fernhollow do not exist.
import type { SiteInput } from './schema.ts';

export default {
  url: 'https://www.example.com',
  demo: true,
  theme: 'cream-ink', // 'cream-ink' | 'clinic' | 'trade'
  // accent: '#0F5FCC', // optional brand colour, contrast checked at build
  lang: 'en',
  locale: 'en_US',
  currency: 'USD',

  business: {
    name: 'Northside Physio',
    schemaType: 'Physiotherapy',
    trade: 'Physical therapy clinic',
    tagline: 'Hands-on physical therapy in Fernhollow',
    description:
      'Physical therapy clinic in Fernhollow for back pain, sports injuries and recovery after surgery. Same week appointments, no referral needed.',
    founded: 2016,
    priceRange: '$$',
  },

  contact: {
    phone: '(202) 555-0142',
    email: 'hello@example.com',
    address: {
      street: '214 Alder Street',
      locality: 'Fernhollow',
      region: 'OR',
      postalCode: '97999',
      country: 'US',
    },
    geo: { lat: 44.0521, lng: -123.0868 },
    hours: [
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '07:30', closes: '19:00' },
      { days: ['Friday'], opens: '07:30', closes: '17:00' },
      { days: ['Saturday'], opens: '09:00', closes: '13:00' },
    ],
    hoursNote: 'Early slots before work on weekdays.',
    bookingUrl: 'https://booking.example.com/northside-physio',
  },

  hero: {
    eyebrow: 'Physical therapy in Fernhollow',
    headline: 'Move without pain again, with a plan you can follow.',
    subhead:
      'One-to-one sessions with a physical therapist, a clear diagnosis on day one and exercises that fit your week. Same week appointments, no referral needed.',
  },

  credentials: [
    'Doctors of Physical Therapy on every shift',
    'No referral needed for most visits',
    'Itemized receipts for insurance claims',
  ],

  // Copy real reviews from a public source (Google, Yelp...) with the date. These are SAMPLE text for the fictional demo.
  reviews: [
    {
      author: 'Sample reviewer A.',
      text: 'I came in with a stiff neck from desk work. After three sessions and ten minutes of exercises a day, it is gone. Clear plan from the first visit.',
      rating: 5,
      source: 'Sample review (fictional demo)',
      date: '2026-09-14',
    },
    {
      author: 'Sample reviewer B.',
      text: 'They had me running again six weeks after an ankle sprain. Every session started with a quick check of what changed since the last one.',
      rating: 5,
      source: 'Sample review (fictional demo)',
      date: '2026-08-02',
    },
    {
      author: 'Sample reviewer C.',
      text: 'Booked online on a Sunday, seen on Tuesday at 7:30 before work. The knee exercises after my surgery were explained step by step.',
      rating: 5,
      source: 'Sample review (fictional demo)',
      date: '2026-06-21',
    },
  ],

  services: [
    {
      slug: 'back-and-neck-pain',
      name: 'Back and neck pain',
      short: 'Find what drives the pain, calm it down, then build the strength that keeps it away.',
      description: [
        'Most back and neck pain gets better with the right movement, not rest. We start with a full assessment to rule out anything that needs a doctor, then treat what we find with hands-on work and a short exercise plan.',
        'You leave the first visit knowing what is going on, what to do at home and how many sessions to expect.',
      ],
      forWho: [
        'Desk workers with a stiff neck or lower back',
        'Pain that keeps coming back every few months',
        'Sciatica or pain that travels into the leg',
      ],
      process: [
        { title: 'Assessment', text: 'History, movement tests and a clear diagnosis in the first 50 minutes.' },
        { title: 'Treatment', text: 'Hands-on therapy plus three to five exercises you can do in ten minutes.' },
        { title: 'Prevention', text: 'Strength and desk setup changes so the pain stays away.' },
      ],
      price: { amount: 85, from: true, unit: 'per session' },
      duration: '50 minute first visit, 30 minute follow-ups',
      faq: [
        {
          q: 'Do I need a scan before I come in?',
          a: 'No. Most back pain does not need a scan. If the assessment shows a scan or a doctor visit is needed, we tell you and write to your doctor.',
        },
        {
          q: 'How many sessions will I need?',
          a: 'Many people need three to six sessions. You get an estimate at the end of the first visit and we review it as you improve.',
        },
      ],
    },
    {
      slug: 'sports-injury-rehab',
      name: 'Sports injury rehab',
      short: 'Sprains, strains and overuse injuries, with a return to sport plan built around your season.',
      description: [
        'From a rolled ankle to a sore Achilles, we assess the injury, settle it down and load it back up in stages until you are back to full training.',
        'Each stage has a test you need to pass before moving on, so you know when it is safe to run, jump or play again.',
      ],
      forWho: ['Runners and team sport players', 'Weekend athletes with a nagging injury', 'Anyone preparing for an event'],
      process: [
        { title: 'Assess', text: 'Find the injured tissue and what loaded it too much.' },
        { title: 'Settle', text: 'Reduce pain and swelling while keeping you as active as possible.' },
        { title: 'Rebuild', text: 'Progressive strength and sport drills with clear return to play tests.' },
      ],
      price: { amount: 95, from: true, unit: 'per session' },
      duration: '50 minutes',
      faq: [
        {
          q: 'Can I keep training while I rehab?',
          a: 'Usually yes. We adjust your training rather than stop it, so you lose less fitness.',
        },
      ],
    },
    {
      slug: 'post-surgery-rehab',
      name: 'Rehab after surgery',
      short: 'Knee, hip and shoulder rehab after surgery, following your surgeon\'s protocol step by step.',
      description: [
        'We follow the protocol from your surgeon and turn it into a plan you can follow at home, with sessions to check progress and adjust the exercises.',
        'Bring your surgery notes to the first visit. If you do not have them, we contact the surgical team with your consent.',
      ],
      forWho: ['Knee replacement or ACL reconstruction', 'Hip replacement', 'Shoulder repair'],
      process: [
        { title: 'Protocol', text: 'We read your surgical notes and set goals for each week.' },
        { title: 'Restore', text: 'Range of motion, swelling control and walking or arm use.' },
        { title: 'Strengthen', text: 'Build strength until daily life and sport feel normal again.' },
      ],
      price: { amount: 95, from: true, unit: 'per session' },
      duration: '50 minutes',
      faq: [
        {
          q: 'When should I start after surgery?',
          a: 'Usually within the first two weeks. Your surgeon gives the start date and we book you in for that week.',
        },
      ],
    },
    {
      slug: 'home-visits',
      name: 'Home visits',
      short: 'Physical therapy at home when getting to the clinic is hard, within Fernhollow.',
      description: [
        'For people who cannot travel easily, a therapist comes to you with a portable table and equipment.',
        'Home visits are useful in the first weeks after surgery or for older adults working on balance and walking.',
      ],
      forWho: ['The first weeks after a hip or knee replacement', 'Older adults working on balance', 'Anyone who cannot drive for now'],
      process: [
        { title: 'Call', text: 'We check that a home visit is the right choice and agree a time.' },
        { title: 'Visit', text: 'Assessment and treatment in your home, with a plan for the week.' },
        { title: 'Move on', text: 'Most people switch to clinic visits once they can travel.' },
      ],
      price: '[TO VERIFY]',
      duration: '60 minutes',
      faq: [],
    },
  ],

  process: [
    { title: 'Book', text: 'Online or by phone. Most people are seen the same week.' },
    { title: 'Get a diagnosis', text: 'A 50 minute first visit ends with what is wrong and what to do about it.' },
    { title: 'Follow the plan', text: 'Short sessions and a few exercises a day. We track progress every visit.' },
  ],

  areas: {
    pages: true,
    map: { src: 'fernhollow-map.png', alt: 'Illustrated map of Fernhollow showing the clinic on Alder Street and the three neighbourhoods we serve' },
    list: [
      {
        slug: 'alder-heights',
        name: 'Alder Heights',
        intro: 'The clinic is on Alder Street, a five minute walk from the Alder Heights library.',
        details: [
          'Street parking on Alder Street is free for two hours, and the number 4 bus stops at Alder and 3rd, right outside.',
          'Many of our Alder Heights patients come in at 7:30 before work, so early weekday slots fill first: book a few days ahead.',
        ],
        travel: 'Walk, or bus 4 to the Alder and 3rd stop.',
      },
      {
        slug: 'riverside-flats',
        name: 'Riverside Flats',
        intro: 'Riverside Flats is home to the Fernhollow river trail, and to a lot of our runners.',
        details: [
          'The river trail loop is 5 kilometers, which makes it our usual first test run when someone returns from a running injury.',
          'From Riverside Flats the clinic is 10 minutes by bike along the Mill Road cycle lane, with bike racks by our front door.',
        ],
        travel: '10 minutes by bike via the Mill Road cycle lane.',
      },
      {
        slug: 'old-mill',
        name: 'Old Mill',
        intro: 'Old Mill has the most stairs and steep streets in Fernhollow, and the most hip and knee questions we hear.',
        details: [
          'After a hip or knee replacement, the hill on Weaver Lane is a real goal: we build stair and slope practice into the plan.',
          'Home visits are available in Old Mill for the first weeks after surgery, when the hill makes getting out hard.',
        ],
        travel: '8 minutes by car, with two accessible parking spaces in front of the clinic.',
      },
    ],
  },

  team: [
    {
      name: 'Maya Okafor',
      role: 'Clinic lead, physical therapist',
      bio: 'Maya leads the clinic and sees most of our back pain and post surgery patients. She is a fictional demo character.',
      credentials: ['Doctor of Physical Therapy (fictional)', 'Licensed physical therapist (fictional)'],
    },
    {
      name: 'Tom Reyes',
      role: 'Sports physical therapist',
      bio: 'Tom works with runners and team sport players and runs the early morning slots. He is a fictional demo character.',
      credentials: ['Doctor of Physical Therapy (fictional)', 'Sports physical therapy residency (fictional)'],
    },
  ],

  about: {
    headline: 'A small clinic that explains what it is doing',
    story: [
      'Northside Physio opened on Alder Street with one treatment room and one rule: every patient leaves the first visit knowing what is wrong and what to do about it.',
      'We still work that way. Sessions are one-to-one, exercises are short enough to actually do, and we tell you when you no longer need us.',
    ],
  },

  faq: [
    {
      q: 'Do I need a referral from my doctor?',
      a: 'No, not for most visits. Some insurance plans ask for one before they pay: check your plan or call us and we will help.',
    },
    {
      q: 'What should I wear?',
      a: 'Comfortable clothes you can move in. For knee or hip problems, shorts make the assessment easier.',
    },
    {
      q: 'Can I get a receipt for my insurance?',
      a: 'Yes. Every session comes with an itemized receipt you can send to your insurer.',
    },
    {
      q: 'How do I cancel or move a visit?',
      a: 'Use the link in your booking email or call us. Please give 24 hours notice so someone else can take the slot.',
    },
  ],

  headings: {
    process: 'From first call to feeling better',
    reviews: 'What patients say',
    faq: 'Questions before your first visit',
    areas: 'In Fernhollow and nearby',
  },

  cta: {
    headline: 'Book your first visit this week',
    text: 'Call us or book online. If physical therapy is not the right fit, we will tell you on the phone and point you to who can help.',
  },

  social: [{ label: 'Instagram', url: 'https://www.instagram.com/example' }],

  legal: {
    entityName: 'Northside Physio LLC (fictional)',
    registration: '[TO VERIFY]',
  },
} satisfies SiteInput;
