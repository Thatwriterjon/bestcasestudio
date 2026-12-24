export type StageId =
  | 'seed'
  | 'series_a'
  | 'series_b'
  | 'series_c'
  | 'pe'
  | 'bootstrapped'
  | 'pre_seed'
  | 'late_or_other';

export type BenchmarkKey = 'seed' | 'series_a' | 'series_b' | 'series_c' | 'pe' | 'all_300';

export type TeamSizeId = '1_25' | '26_50' | '51_100' | '101_250' | '251_plus';

export type PillarId = 'library' | 'conversion' | 'craft' | 'aid' | 'video';

export type TierId = 'invisible' | 'average' | 'contender' | 'leader';

export type PillarStatus = 'weak' | 'solid' | 'strong';

export type QuestionId =
  | 'q1'
  | 'q2'
  | 'q3'
  | 'q4'
  | 'q5'
  | 'q6'
  | 'q7'
  | 'q8'
  | 'q9'
  | 'q10'
  | 'q11'
  | 'q12'
  | 'q13'
  | 'q14'
  | 'q15'
  | 'q16'
  | 'q17'
  | 'q18';

export type CtaVariantId = 'verify_pending' | 'under_60' | 'over_60';

export interface StageOption {
  id: StageId;
  label: string;
  routingMode: 'studied_cohort' | 'general_baseline';
  primaryBenchmarkKey: BenchmarkKey;
  peerLabel: string;
  secondaryReference: string;
}

export interface TeamSizeOption {
  id: TeamSizeId;
  label: string;
  benchmarkMedian: number;
}

export interface QuestionOption {
  id: string;
  label: string;
  points: number;
  pendingPoints?: number;
  flag?: 'zero_case_studies' | 'hidden_pricing' | 'pending_ego' | 'zero_video';
}

export interface QuestionDef {
  id: QuestionId;
  number: number;
  pillar: PillarId;
  prompt: string;
  helper: string;
  maxPoints: number;
  skipWhenZeroCaseStudies?: boolean;
  skipWhenZeroVideo?: boolean;
  options: QuestionOption[];
}

export interface PillarDef {
  id: PillarId;
  number: number;
  title: string;
  shortTitle: string;
  maxPoints: number;
  intro: string;
  verdicts: Record<PillarStatus, string>;
}

export interface BenchmarkRow {
  key: BenchmarkKey;
  label: string;
  n: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
  pillars: Record<PillarId, { median: number; mean: number }>;
  pctWithVideo: number;
  medianCaseStudies: number;
}

export interface TierDef {
  id: TierId;
  label: string;
  min: number;
  max: number;
  shareLabel: string;
  verdict: string;
}

export interface FixCopyDef {
  id: string;
  questionId: QuestionId;
  pointsLabel: string;
  copy: string;
}

export const INTRO_COPY = {
  eyebrow: 'B2B SaaS Proof Scorecard',
  headline: 'Score your B2B SaaS customer proof in 3 minutes',
  paragraphs: [
    'We audited 300 B2B SaaS websites and 472 customer case studies from Seed to Private Equity to find out what separates the sites that win buyer trust from the ones that look invisible.',
    "Answer up to 18 quick questions below. You'll get a Proof Score out of 100, see how you stack up against companies at your stage, and get three specific fixes you can act on this week. No email gate to see your score.",
  ],
  disclosure:
    'Quick disclosure up front: Best Case Studio produces B2B SaaS video case studies, so we obviously think customer video matters. That said, the weightings below come straight from our 300-company study, where 100% of the companies scoring 80 or above had real customer video and 90% earned full marks on AI Discoverability.',
} as const;

export const STAGE_QUESTION = 'Which stage best describes your company right now?';

export const STAGES: StageOption[] = [
  {
    id: 'seed',
    label: 'Seed',
    routingMode: 'studied_cohort',
    primaryBenchmarkKey: 'seed',
    peerLabel: 'Seed',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'series_a',
    label: 'Series A',
    routingMode: 'studied_cohort',
    primaryBenchmarkKey: 'series_a',
    peerLabel: 'Series A',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'series_b',
    label: 'Series B',
    routingMode: 'studied_cohort',
    primaryBenchmarkKey: 'series_b',
    peerLabel: 'Series B',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'series_c',
    label: 'Series C',
    routingMode: 'studied_cohort',
    primaryBenchmarkKey: 'series_c',
    peerLabel: 'Series C',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'pe',
    label: 'Private Equity',
    routingMode: 'studied_cohort',
    primaryBenchmarkKey: 'pe',
    peerLabel: 'Private Equity',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'bootstrapped',
    label: 'Bootstrapped / self-funded',
    routingMode: 'general_baseline',
    primaryBenchmarkKey: 'all_300',
    peerLabel: 'all 300 studied B2B SaaS',
    secondaryReference: 'All 300 (median 38.5)',
  },
  {
    id: 'pre_seed',
    label: 'Pre-Seed',
    routingMode: 'general_baseline',
    primaryBenchmarkKey: 'all_300',
    peerLabel: 'all 300 studied B2B SaaS',
    secondaryReference: 'Seed (median 21.0) as next milestone',
  },
  {
    id: 'late_or_other',
    label: 'Series D+, public, or other',
    routingMode: 'general_baseline',
    primaryBenchmarkKey: 'all_300',
    peerLabel: 'all 300 studied B2B SaaS',
    secondaryReference: 'Series C (median 52.5) & Top Leader (80+)',
  },
];

export const TEAM_SIZE_QUESTION = 'Rough team size?';

export const TEAM_SIZES: TeamSizeOption[] = [
  { id: '1_25', label: '1 to 25', benchmarkMedian: 12.0 },
  { id: '26_50', label: '26 to 50', benchmarkMedian: 40.0 },
  { id: '51_100', label: '51 to 100', benchmarkMedian: 33.0 },
  { id: '101_250', label: '101 to 250', benchmarkMedian: 49.0 },
  { id: '251_plus', label: '251+', benchmarkMedian: 50.0 },
];

export const PILLARS: PillarDef[] = [
  {
    id: 'library',
    number: 1,
    title: 'Case study library',
    shortTitle: 'Library',
    maxPoints: 20,
    intro:
      "Why it's scored: 32.3% of the 300 companies have zero verified case studies, and 29.5% of dated stories are over a year old.",
    verdicts: {
      weak: 'Too thin, anonymous, or stale to reassure cautious buyers.',
      solid: 'Decent foundation, though freshness or named depth still needs work.',
      strong: 'Deep, named, and current. Your library does its job.',
    },
  },
  {
    id: 'conversion',
    number: 2,
    title: 'Conversion and money pages',
    shortTitle: 'Conversion',
    maxPoints: 20,
    intro:
      "Why it's scored: Even among companies with 5+ case studies, 27% leave their demo page empty of proof and 31.5% leave their pricing page empty.",
    verdicts: {
      weak: "Good proof won't convert if buyers can't find it on money pages.",
      solid: 'Visible in places, with at least one conversion page leaking trust.',
      strong: 'Proof shows up right where buyers decide to book or buy.',
    },
  },
  {
    id: 'craft',
    number: 3,
    title: 'Story craft',
    shortTitle: 'Craft',
    maxPoints: 20,
    intro: 'Quick spot-checks on your newest stories to separate real buyer proof from vendor fluff.',
    verdicts: {
      weak: 'Stories read like vendor summaries or bury their best numbers.',
      solid: 'Solid substance, with easy headline or quote wins still open.',
      strong: 'Specific, customer-first stories buyers actually read.',
    },
  },
  {
    id: 'aid',
    number: 4,
    title: 'AI Discoverability',
    shortTitle: 'AI Discoverability',
    maxPoints: 15,
    intro: 'How easily Google and AI search engines can crawl, verify, date, and cite your customer proof.',
    verdicts: {
      weak: 'Search engines and LLMs struggle to crawl, date, or cite your proof.',
      solid: 'Crawlable, though missing publish dates or named prior tools limits AI citations.',
      strong: 'Built cleanly for Google search and AI shortlisting.',
    },
  },
  {
    id: 'video',
    number: 5,
    title: 'Customer video',
    shortTitle: 'Customer video',
    maxPoints: 25,
    intro: '74% of the 300 companies score 0 here, and 100% of Top Proof Leaders have customer video.',
    verdicts: {
      weak: 'Zero customer video caps your score around 60, even with 50 written stories.',
      solid: "You're ahead of 74% of SaaS; YouTube or transcripts will multiply the return.",
      strong: 'Real customers on camera, properly distributed and transcribed.',
    },
  },
];

export const QUESTIONS: QuestionDef[] = [
  // Pillar 1: Case study library (20 pts)
  {
    id: 'q1',
    number: 1,
    pillar: 'library',
    prompt: 'How many verified customer case studies are live on your website?',
    helper: 'Count dedicated customer stories, whether written or video. Skip bare logo walls and one-line testimonials.',
    maxPoints: 12,
    options: [
      { id: '0', label: '0', points: 0, flag: 'zero_case_studies' },
      { id: '1_3', label: '1 to 3', points: 4 },
      { id: '4_11', label: '4 to 11 (or 12+ with fewer than 12 named customers)', points: 8 },
      { id: '12_plus', label: '12 or more named customer case studies', points: 12 },
    ],
  },
  {
    id: 'q2',
    number: 2,
    pillar: 'library',
    prompt: 'Do your case studies feature real, named interviewees with their job title?',
    helper: 'Think "Sarah Patel, VP of Operations at Acme" instead of "Operations leader at a Fortune 500 retailer".',
    maxPoints: 4,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q3',
    number: 3,
    pillar: 'library',
    prompt: 'Have you published at least one new case study in the last 12 months?',
    helper: "If your stories don't carry dates and you aren't sure when the newest one went live, pick No.",
    maxPoints: 4,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },

  // Pillar 2: Conversion and money pages (20 pts)
  {
    id: 'q4',
    number: 4,
    pillar: 'conversion',
    prompt: 'Does your homepage show customer proof beyond a logo wall?',
    helper:
      'Count a customer quote, a specific customer count (like "450+ finance teams"), third-party review badges, or a customer video. A bare logo strip scores 0.',
    maxPoints: 5,
    options: [
      { id: 'yes', label: 'Yes', points: 5 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q5',
    number: 5,
    pillar: 'conversion',
    prompt: 'Is your case study hub linked directly in your main top navigation bar?',
    helper: "Buyers shouldn't have to hunt in your footer or click three levels deep to find customer stories.",
    maxPoints: 5,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 5 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q6',
    number: 6,
    pillar: 'conversion',
    prompt: 'Does your pricing page include customer proof (quotes, case study links, logos, or video)?',
    helper:
      "Selling enterprise contracts with hidden pricing? That's normal: 63% of the 300 companies we studied skip a public pricing page, and our #2 and #3 overall leaders still scored 90+ without one.",
    maxPoints: 4,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no_proof', label: 'No, our pricing page has no customer proof', points: 0 },
      {
        id: 'hidden_pricing',
        label: "We don't publish a public pricing page",
        points: 0,
        flag: 'hidden_pricing',
      },
    ],
  },
  {
    id: 'q7',
    number: 7,
    pillar: 'conversion',
    prompt: 'Does your "Book a Demo" or contact page include customer proof next to the form?',
    helper: 'Any visible logo strip, customer quote, metric, or case study link on the page where buyers request a call counts.',
    maxPoints: 3,
    options: [
      { id: 'yes', label: 'Yes', points: 3 },
      { id: 'no', label: "No (or we don't have a demo page)", points: 0 },
    ],
  },
  {
    id: 'q8',
    number: 8,
    pillar: 'conversion',
    prompt: 'Do most of your case study pages end with a clear in-content call to action?',
    helper:
      'Count a CTA built into the bottom of the story itself (such as "Book a demo" or "See how it works"). Ignore your site-wide footer.',
    maxPoints: 3,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 3 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },

  // Pillar 3: Story craft (20 pts)
  {
    id: 'q9',
    number: 9,
    pillar: 'craft',
    prompt: 'Do your case studies include hard, quantified customer results anywhere in the story?',
    helper:
      'Look for specific numbers: percentages, hours saved, cost reductions, or revenue impact. "Saved lots of time" doesn\'t count.',
    maxPoints: 4,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q10',
    number: 10,
    pillar: 'craft',
    prompt: 'Open your 3 newest case studies. Do at least 2 of the H1 headlines contain a specific number?',
    helper:
      'Example: "How Acme cut onboarding time by 43%". In our study, 59% of stories that already had hard metrics left them out of the headline.',
    maxPoints: 6,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 6 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q11',
    number: 11,
    pillar: 'craft',
    prompt: 'Do at least 2 of your 3 newest case studies contain 2 or more direct quotation blocks from a named customer?',
    helper: 'Nearly 1 in 3 B2B SaaS case studies we analysed had zero direct customer quotes.',
    maxPoints: 4,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q12',
    number: 12,
    pillar: 'craft',
    prompt:
      "In your newest case study, does the customer's company name appear at least as often as your own brand name?",
    helper:
      "We call this the Vendor Ego Ratio. Half of named SaaS stories talk about the vendor more than the customer. Don't have a story open? Click 'Not sure' and we'll check it for you.",
    maxPoints: 6,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes (1.0x or lower)', points: 6 },
      { id: 'no', label: 'No (our brand name appears more often)', points: 0 },
      {
        id: 'not_sure',
        label: "Not sure / haven't checked",
        points: 0,
        pendingPoints: 6,
        flag: 'pending_ego',
      },
    ],
  },

  // Pillar 4: AI Discoverability (15 pts)
  {
    id: 'q13',
    number: 13,
    pillar: 'aid',
    prompt: 'Are your case studies published as ungated, crawlable HTML web pages?',
    helper:
      "If buyers have to fill in a form or download a PDF to read your stories, Google and AI search tools can't properly read or cite them.",
    maxPoints: 6,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 6 },
      { id: 'no', label: 'No (gated forms or PDFs)', points: 0 },
    ],
  },
  {
    id: 'q14',
    number: 14,
    pillar: 'aid',
    prompt: 'Do most of your case study pages display a visible publish date?',
    helper:
      '48% of the 472 stories we studied hid their publish dates, which makes buyers and AI search engines treat the proof as potentially stale.',
    maxPoints: 4,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
  {
    id: 'q15',
    number: 15,
    pillar: 'aid',
    prompt: 'Do at least 2 of your 3 newest case studies name the old tool or workflow the customer switched from?',
    helper:
      'When buyers ask ChatGPT or Perplexity for alternatives to a competitor or manual process, AI search tools pull stories that explicitly name what was replaced. Nearly a third (32%) of the 472 stories we studied left this out.',
    maxPoints: 5,
    skipWhenZeroCaseStudies: true,
    options: [
      { id: 'yes', label: 'Yes', points: 5 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },

  // Pillar 5: Customer video (25 pts)
  {
    id: 'q16',
    number: 16,
    pillar: 'video',
    prompt: 'How many dedicated customer video case studies or testimonials are live on your website?',
    helper:
      'Count real customers speaking on camera about working with you. Exclude product demos, webinar replays, sizzle reels, and founder explainers.',
    maxPoints: 18,
    options: [
      { id: 'none', label: 'None', points: 0, flag: 'zero_video' },
      { id: '1', label: '1 customer video', points: 12 },
      { id: '2_plus', label: '2 or more customer videos', points: 18 },
    ],
  },
  {
    id: 'q17',
    number: 17,
    pillar: 'video',
    prompt: 'Are your customer videos hosted on YouTube?',
    helper:
      'Wistia and Vimeo are fine for player analytics, yet YouTube transcripts get indexed by Google and AI search engines. Over half (53%) of video-using SaaS companies miss this.',
    maxPoints: 4,
    skipWhenZeroVideo: true,
    options: [
      { id: 'yes', label: 'Yes', points: 4 },
      { id: 'no', label: 'No (Wistia, Vimeo, or self-hosted only)', points: 0 },
    ],
  },
  {
    id: 'q18',
    number: 18,
    pillar: 'video',
    prompt: 'Do your video case study pages include a written companion story or full transcript on the page?',
    helper: 'Most B2B buyers scan before they press play, and AI search tools read text on the page.',
    maxPoints: 3,
    skipWhenZeroVideo: true,
    options: [
      { id: 'yes', label: 'Yes', points: 3 },
      { id: 'no', label: 'No', points: 0 },
    ],
  },
];

export const TIERS: TierDef[] = [
  {
    id: 'invisible',
    label: 'Invisible',
    min: 0,
    max: 34,
    shareLabel: '46% (138 companies)',
    verdict:
      "Your product may be doing great work for customers, yet a buyer researching you on their own can't verify it. You're in the same boat as 46% of the 300 SaaS companies we studied. Right now, your sales team is doing heavy lifting that your website should handle before anyone books a call.",
  },
  {
    id: 'average',
    label: 'Average',
    min: 35,
    max: 59,
    shareLabel: '31% (94 companies)',
    verdict:
      'You\'ve got the basics in place, which puts you right in the middle of the 300-company pack. The catch is that "average" in B2B SaaS still leaves a lot of buyer trust on the table. Most companies in this band have written stories sitting on their site, then lose points to zero customer video, buried metrics, or bare demo pages.',
  },
  {
    id: 'contender',
    label: 'Strong Contender',
    min: 60,
    max: 79,
    shareLabel: '16% (48 companies)',
    verdict:
      "You're ahead of roughly three-quarters of the B2B SaaS websites we audited. Companies stuck in this tier rarely need to double their case study volume. You're usually one or two targeted upgrades away from Top Proof Leader territory, most often YouTube-hosted customer video or cleaner AI Discoverability basics.",
  },
  {
    id: 'leader',
    label: 'Top Proof Leader',
    min: 80,
    max: 100,
    shareLabel: '7% (20 companies)',
    verdict:
      'You sit in the top 7% of the 300 B2B SaaS companies we studied. Every single Top Proof Leader in our dataset has real customer video, 90% earn full marks on AI Discoverability, and they put proof directly on their highest-intent pages. Your job from here is staying fresh and defending that edge.',
  },
];

export const BENCHMARKS: Record<BenchmarkKey, BenchmarkRow> = {
  seed: {
    key: 'seed',
    label: 'Seed',
    n: 60,
    p25: 5.0,
    median: 21.0,
    p75: 45.0,
    p90: 63.8,
    pillars: {
      library: { median: 4.0, mean: 4.9 },
      conversion: { median: 8.0, mean: 8.0 },
      craft: { median: 0.0, mean: 3.9 },
      aid: { median: 3.0, mean: 5.5 },
      video: { median: 0.0, mean: 3.5 },
    },
    pctWithVideo: 18,
    medianCaseStudies: 1.0,
  },
  series_a: {
    key: 'series_a',
    label: 'Series A',
    n: 60,
    p25: 5.0,
    median: 33.5,
    p75: 56.8,
    p90: 75.0,
    pillars: {
      library: { median: 8.0, mean: 7.9 },
      conversion: { median: 10.5, mean: 10.2 },
      craft: { median: 4.0, mean: 5.6 },
      aid: { median: 6.0, mean: 6.0 },
      video: { median: 0.0, mean: 5.0 },
    },
    pctWithVideo: 27,
    medianCaseStudies: 3.0,
  },
  series_b: {
    key: 'series_b',
    label: 'Series B',
    n: 60,
    p25: 8.8,
    median: 37.5,
    p75: 58.0,
    p90: 77.2,
    pillars: {
      library: { median: 12.0, mean: 9.3 },
      conversion: { median: 10.0, mean: 10.3 },
      craft: { median: 4.0, mean: 5.7 },
      aid: { median: 10.0, mean: 7.7 },
      video: { median: 0.0, mean: 4.7 },
    },
    pctWithVideo: 23,
    medianCaseStudies: 6.0,
  },
  series_c: {
    key: 'series_c',
    label: 'Series C',
    n: 60,
    p25: 25.2,
    median: 52.5,
    p75: 61.2,
    p90: 81.0,
    pillars: {
      library: { median: 16.0, mean: 11.7 },
      conversion: { median: 12.0, mean: 10.9 },
      craft: { median: 8.0, mean: 7.2 },
      aid: { median: 10.0, mean: 8.4 },
      video: { median: 0.0, mean: 7.4 },
    },
    pctWithVideo: 40,
    medianCaseStudies: 11.0,
  },
  pe: {
    key: 'pe',
    label: 'Private Equity',
    n: 60,
    p25: 26.2,
    median: 43.0,
    p75: 55.8,
    p90: 75.1,
    pillars: {
      library: { median: 12.0, mean: 11.1 },
      conversion: { median: 11.5, mean: 10.9 },
      craft: { median: 5.0, mean: 5.6 },
      aid: { median: 10.0, mean: 8.3 },
      video: { median: 0.0, mean: 4.6 },
    },
    pctWithVideo: 22,
    medianCaseStudies: 7.5,
  },
  all_300: {
    key: 'all_300',
    label: 'All 300',
    n: 300,
    p25: 8.8,
    median: 38.5,
    p75: 57.2,
    p90: 76.0,
    pillars: {
      library: { median: 8.0, mean: 9.0 },
      conversion: { median: 10.0, mean: 10.1 },
      craft: { median: 4.0, mean: 5.6 },
      aid: { median: 6.0, mean: 7.2 },
      video: { median: 0.0, mean: 5.0 },
    },
    pctWithVideo: 26,
    medianCaseStudies: 5.0,
  },
};

export const FIX_COPY_BANK: Record<string, FixCopyDef> = {
  q16_none: {
    id: 'q16_none',
    questionId: 'q16',
    pointsLabel: '+12 to +18 pts',
    copy: 'Add real customer video. Across our 300-company study, 74% have none, and even 50-story written libraries stall around 60/100 without it. One 30-minute remote customer interview gives you a written story, a 90-second video, and social clips in 28 days.',
  },
  q16_one: {
    id: 'q16_one',
    questionId: 'q16',
    pointsLabel: '+6 pts',
    copy: "Build past a single video. One customer video proves you tried it; two or three across different use cases prove it wasn't a fluke and earn the full volume points.",
  },
  q1_zero: {
    id: 'q1_zero',
    questionId: 'q1',
    pointsLabel: '+4 to +12 pts',
    copy: 'Publish your first three named customer stories. A logo wall with zero stories behind it (true for 25% of logo-wall sites in our study) leaves buyers guessing whether those companies still use you.',
  },
  q1_1_3: {
    id: 'q1_1_3',
    questionId: 'q1',
    pointsLabel: '+4 to +8 pts',
    copy: 'Grow past a starter shelf. Moving from 3 stories to 4+ named case studies gets you past the basic credibility mark and gives sales reps relevant stories for different buyer personas.',
  },
  q1_4_11: {
    id: 'q1_4_11',
    questionId: 'q1',
    pointsLabel: '+4 pts',
    copy: "Aim for 12 named stories over the next year. That's the depth mark where libraries stop looking hand-picked and start covering every major objection in your pipeline.",
  },
  q2: {
    id: 'q2',
    questionId: 'q2',
    pointsLabel: '+4 pts',
    copy: 'Put real names and job titles on your stories. In our study, anonymous case studies were almost 6x less likely to include video and twice as likely to contain zero direct quotes.',
  },
  q3: {
    id: 'q3',
    questionId: 'q3',
    pointsLabel: '+4 pts',
    copy: 'Publish something fresh this quarter. Nearly 30% of dated stories in our study were over a year old, and stale proof quietly signals a stalled product.',
  },
  q4: {
    id: 'q4',
    questionId: 'q4',
    pointsLabel: '+5 pts',
    copy: 'Back up your homepage logos with real human proof. Add one named customer quote with a face, a specific customer count, or a short customer video clip right next to the logo strip.',
  },
  q5: {
    id: 'q5',
    questionId: 'q5',
    pointsLabel: '+5 pts',
    copy: 'Put "Customers" or "Case Studies" in your main header nav. 23% of hubs in our study sit buried in footers or dropdowns, and those sites score 17.5 points lower on median Proof Score.',
  },
  q6: {
    id: 'q6',
    questionId: 'q6',
    pointsLabel: '+4 pts',
    copy: 'Add one relevant quote and case study link right beside your pricing tiers. 38% of SaaS pricing pages miss this, right at the moment buyers are weighing cost against risk.',
  },
  hidden_pricing_bare_demo: {
    id: 'hidden_pricing_bare_demo',
    questionId: 'q7',
    pointsLabel: '+3 pts (high priority)',
    copy: 'Put proof next to your demo form this week. In our study, companies with hidden pricing scored less than half as well on proof as companies with public pricing (18/80 vs 39/80). Asking buyers to book a call without seeing a price or a single customer result creates huge friction.',
  },
  q7: {
    id: 'q7',
    questionId: 'q7',
    pointsLabel: '+3 pts',
    copy: 'Drop a customer quote, metric, or 60-second video next to your demo calendar. 36% of demo pages in our study are completely bare at the exact second a buyer decides whether to submit the form.',
  },
  q8: {
    id: 'q8',
    questionId: 'q8',
    pointsLabel: '+3 pts',
    copy: 'Add a direct CTA block to the end of your case study template. 34% of all stories we analysed (and 46% at Series C) end in a dead end right after a buyer finishes reading 900 words of proof.',
  },
  q9: {
    id: 'q9',
    questionId: 'q9',
    pointsLabel: '+4 pts',
    copy: 'Get specific numbers out of your next customer interview. Even a conservative range ("cut weekly reporting from 6 hours to 45 minutes") beats vague praise by a mile.',
  },
  q10: {
    id: 'q10',
    questionId: 'q10',
    pointsLabel: '+6 pts',
    copy: 'Pull your best metric into the H1 headline today. 59% of stories that already have hard ROI numbers bury them in body copy instead of leading with them.',
  },
  q11: {
    id: 'q11',
    questionId: 'q11',
    pointsLabel: '+4 pts',
    copy: 'Let the customer speak in their own words. Interview them live for 20 minutes and pull at least two specific quotes about what broke before they switched and what changed after.',
  },
  q12: {
    id: 'q12',
    questionId: 'q12',
    pointsLabel: '+6 pts',
    copy: 'Rewrite your latest story so the customer is the main character. When your brand name shows up more often than theirs, the page reads like a product brochure and loses buyer trust.',
  },
  q13: {
    id: 'q13',
    questionId: 'q13',
    pointsLabel: '+6 pts',
    copy: 'Move your stories out of PDFs and off lead-gen forms into clean HTML pages. Gated PDFs hide your best sales evidence from both impatient buyers and AI search engines.',
  },
  q14: {
    id: 'q14',
    questionId: 'q14',
    pointsLabel: '+4 pts',
    copy: "Switch publish dates back on in your CMS. Nearly half of SaaS case studies hide their dates, which hurts AI Discoverability because search systems can't tell if your proof is from last month or 2019.",
  },
  q15: {
    id: 'q15',
    questionId: 'q15',
    pointsLabel: '+5 pts',
    copy: 'Name the old tool or workflow the customer replaced. Nearly a third (32%) of the 472 stories we studied left this out, which stops AI search tools from citing your case studies when buyers search for alternatives to a competitor or manual process.',
  },
  q17: {
    id: 'q17',
    questionId: 'q17',
    pointsLabel: '+4 pts',
    copy: 'Upload your existing customer videos to YouTube with clean titles and descriptions. Keep Wistia or Vimeo for site embeds if you prefer, yet YouTube gives you search visibility and indexed transcripts for free.',
  },
  q18: {
    id: 'q18',
    questionId: 'q18',
    pointsLabel: '+3 pts',
    copy: 'Add a short written summary or clean transcript underneath every customer video. Buyers scanning on mute at their desks (and LLMs crawling the page) need text to read.',
  },
};

export const CTA_VARIANTS: Record<
  CtaVariantId,
  {
    heading: string;
    buttonLabel: string;
    secondaryLink?: { label: string; href: string };
  }
> = {
  verify_pending: {
    heading: 'Want your exact verified score?',
    buttonLabel: 'Verify my score',
  },
  under_60: {
    heading: 'Want us to close the gap without you chasing customers?',
    buttonLabel: 'Request a free manual Proof Audit',
    secondaryLink: { label: 'See how it works', href: '/how-it-works/' },
  },
  over_60: {
    heading: "You're already ahead of most of the market. Want a second pair of eyes?",
    buttonLabel: 'Get a free manual check',
    secondaryLink: { label: 'See our examples', href: '/examples/' },
  },
};
