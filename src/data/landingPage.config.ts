/**
 * Content + flags for the /b2b-case-study-writer/ paid-search landing page.
 * Edit copy, flip flags, or add testimonials here without touching the page or its
 * components. Shared facts (inclusions, steps, FAQ) are sourced from the same place the
 * homepage sources them, rather than duplicated — see the comment on each field.
 */

export interface LandingTestimonial {
  quote: string;
  name: string;
  title: string;
  company: string;
  /** Root-relative path under /public, e.g. "/testimonials/jane-doe.jpg". */
  photo?: string;
  caseStudyHref?: string;
}

export const landingPage = {
  noindex: true,

  header: {
    ctaLabel: 'Book a call',
  },

  hero: {
    h1: 'B2B case studies for SaaS, written and on video',
    subhead: 'One customer interview. Video, written, and social assets for $4,500 (or 3 stories for $12,000), delivered within 28 days of the interview.',
    primaryCta: 'Book a 20-minute call',
    secondaryLinkLabel: 'See a real example',
  },

  /** Pricing and "what you get" now read from src/data/pricing.config.ts (the site-wide single
   *  source of truth for the two products) rather than being duplicated here. See
   *  b2b-case-study-writer.astro's #what-you-get and #price sections. */

  /** Which worked examples (src/data/examples.ts) to embed. The featured slug is embedded
   *  directly and ungated; the second slug is linked underneath as "see another sample". */
  proofSample: {
    featuredSlug: 'saasydb-leadforce-solutions',
    secondSlug: undefined as string | undefined,
  },

  /** Mirrors HowItWorks.astro's steps for the paid-landing page. */
  steps: [
    {
      num: '01',
      title: 'You make the <em>intro</em>.',
      body: 'One warm email to your best customer. That\'s your entire job in this process.',
    },
    {
      num: '02',
      title: 'We run the <em>interview</em>.',
      body: 'One recorded conversation, 20 to 30 minutes. We handle the scheduling, the questions, the awkward bits.',
    },
    {
      num: '03',
      title: 'You get your <em>case study package</em>.',
      body: 'All 7 deliverables, delivered within 28 days of the interview, ready to publish.',
    },
  ],

  terms: {
    paymentTerms: '50% upfront ($2,250) to book a single video case study, 50% when first drafts land. The $12,000 3-Story Pack is 100% upfront, unlocking the $1,500 savings.',
    revisions: 'One consolidated round from you. If your customer wants changes after they review it, we make those too.',
    notIncludedNote: 'No upsells. The only thing you\'ll spend after is the time it takes to post it.',
  },

  who: {
    intro: 'Best Case Studio is a two-person, husband-and-wife studio. Jon runs every interview personally, that part is never delegated.',
    jonBio: 'Jon McGreevy leads every project end to end, drawing on over 9 years working with B2B SaaS and tech teams on positioning, content, and conversion. Jessie McGreevy brings a Scrum Master and project-operations background to owning the ask, scheduling, and approvals.',
    studioNote: 'Named-customer stories only — every asset is approved by your customer before anything goes live.',
  },

  /** Order numbers from src/content/faq/*.yaml to show on this page, in that order. Orders 4
   *  and 6 cover the two-product question ("just written?" / "what's in video?") that this
   *  page's own hero raises by advertising both formats. Order 9 ("outside the UK?") covers
   *  the ads' "Remote interviews" callout. All reused verbatim from the shared FAQ file. */
  faqOrders: [1, 2, 4, 6, 7, 8, 9],

  /** Package-specific testimonials. Empty until Jon has delivered packages and cleared quotes
   *  for paid campaigns. The section renders nothing at all while this is empty. */
  testimonials: [] as LandingTestimonial[],

  /** The testimonials in src/content/testimonials/ are about Jon's freelance copywriting, not
   *  this package. Off by default — flip on once specific ones are cleared for paid traffic. */
  showFreelanceTestimonials: false,
  freelanceTestimonialsLabel: 'From my freelance copywriting work',
  freelanceTestimonialsMax: 3,

  /** The homepage logo wall ("Brands Jon has worked with as a writer"). Off by default — same
   *  reasoning as showFreelanceTestimonials. */
  showWorkedWithLogos: false,

  /** Calendly URL already live on /contact/. Swap this (and bookingProvider, if it stops being
   *  Calendly) without touching the booking component. */
  bookingProvider: 'calendly' as 'calendly' | 'cal.com' | 'none',
  bookingUrl: 'https://calendly.com/thatwriterjon/best-case-studio',

  /** Shown instead of a calendar when bookingUrl is empty, or if the embed fails to load.
   *  Edit the reply-time line here, it is not hardcoded in the component. */
  bookingFallbackMessage: 'Thanks, that\'s through. We\'ll reply within one business day.',

  leadFormEndpoint: '/api/lead',

  /** Google Ads conversion tracking. Empty by default — nothing fires until these are filled
   *  in. booking_confirmed is the primary conversion; lead_form_submit and sample_link_click
   *  are secondary. See the tracking script for where these are read. */
  tracking: {
    googleAdsId: '',
    conversionLabels: {
      booking_confirmed: '',
      lead_form_submit: '',
      sample_link_click: '',
    },
  },
};
