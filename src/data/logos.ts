/**
 * Logo wall entries: Best Case Studio clients.
 */
export interface LogoEntry {
  name: string;
  /** Path under /public, e.g. "/logos/measurable-energy.svg" or "/logos/lillyworks.webp". */
  svgPath?: string;
  /** Optional href to the brand site, opens in new tab if set. */
  href?: string;
  /** Optical scale variant so wide, pill-framed, and icon-tall marks sit at the same visual weight. */
  scale?: 'wide' | 'xwide' | 'pill' | 'tall';
}

export const studioClientLogos: LogoEntry[] = [
  { name: 'LillyWorks', svgPath: '/logos/lillyworks.webp', scale: 'wide' },
  { name: 'Stack Against', svgPath: '/logos/stack-against.webp', scale: 'xwide' },
  { name: 'Measurable Energy', svgPath: '/logos/measurable-energy.svg', scale: 'pill' },
  { name: 'SaasyDB', svgPath: '/examples/saasydb.svg', scale: 'tall' },
];

/** Default export used across homepage and secondary surfaces. */
export const logos: LogoEntry[] = studioClientLogos;

export const LOGOS_FINAL = true;
