/**
 * Central pricing configuration for Best Case Studio (2027 source of truth).
 * All prices across the site (pricing section, FAQ, compare pages,
 * meta descriptions, schema) must be read from this file.
 */

export interface PricingProduct {
  id: string;
  name: string;
  price: string;
  priceNumeric: number;
  whatYouGet: string;
  features: string[];
  deliveryTime: string;
  paymentTerms: string;
}

export interface StoryPack {
  id: string;
  name: string;
  storyCount: number;
  price: string;
  priceNumeric: number;
  perStoryPrice: string;
  savings: string;
  validity: string;
  deliveryTime: string;
  paymentTerms: string;
  features: string[];
}

export const pricingConfig = {
  video: {
    id: 'video',
    name: 'Video case study',
    price: '$4,500',
    priceNumeric: 4500,
    whatYouGet:
      'The written case study (structured for Google search and AI citations), a 2 to 3 minute customer video, a 30 to 60 second cut for your homepage and emails, videos for social media, a LinkedIn carousel, a pull-quote and short summary your sales team can paste into an email, and a "when to use what" guide',
    features: [
      'The written case study (structured for Google search and AI citations)',
      'A 2 to 3 minute customer video',
      'A 30 to 60 second cut for your homepage and emails',
      'Videos for social media',
      'A LinkedIn carousel',
      'A pull-quote and short summary your sales team can paste into an email',
      'A "when to use what" guide',
    ],
    deliveryTime: 'within 28 days of the interview',
    paymentTerms: '50% upfront ($2,250) to book the slot, 50% ($2,250) when first drafts land.',
  } as PricingProduct,

  pack: {
    id: 'three-story-pack',
    name: '3-Story Pack',
    storyCount: 3,
    price: '$12,000',
    priceNumeric: 12000,
    perStoryPrice: '$4,000',
    savings: '$1,500',
    validity: 'Valid for 12 months',
    deliveryTime: 'within 28 days of each interview',
    paymentTerms: '100% upfront ($12,000), which unlocks the $1,500 savings.',
    features: [
      'Three complete video case studies (all 7 deliverables per story)',
      '$4,000 per story (save $1,500 vs. buying individually)',
      'Valid for 12 months: deploy at your own pace',
      'Use all three for a launch, or spread them one per quarter',
      'No monthly retainer, no wasted slots',
    ],
  } as StoryPack,

  written: {
    id: 'written',
    name: 'Written case study',
    price: '$2,500',
    priceNumeric: 2500,
    whatYouGet:
      'One done-for-you written story (structured for Google search and AI citations), handled from your warm intro to written customer sign-off',
    features: [
      'One done-for-you written case study (structured for Google search and AI citations)',
      'From the ask to your approval',
    ],
    deliveryTime: 'within 28 days of the interview',
    paymentTerms: '50% upfront ($1,250) to book the slot, 50% ($1,250) when first drafts land.',
  } as PricingProduct,

  writtenFallbackNote:
    'Customer not comfortable on camera? We also offer written-only case studies for $2,500 (delivered within 28 days of the interview; 50% upfront, 50% on first draft).',

  guideNote:
    'Every video case study includes a one-page "when to use what" guide showing which piece to send at each stage of a deal.',
};
