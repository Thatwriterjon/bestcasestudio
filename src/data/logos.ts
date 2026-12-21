/**
 * Logo wall entries, grouped into Best Case Studio clients and
 * brands Jon has worked with as a writer.
 */
export interface LogoEntry {
  name: string;
  /** Path under /public, e.g. "/logos/google.webp" or "/logos/rally.svg". */
  svgPath?: string;
  /** Optional href to the brand site, opens in new tab if set. */
  href?: string;
  /** Optical scale variant so ultra-wide wordmarks sit at the same visual cap-height. */
  scale?: 'wide' | 'xwide';
}

export const studioClientLogos: LogoEntry[] = [
  { name: 'SaasyDB', svgPath: '/examples/saasydb.svg' },
  { name: 'LillyWorks', svgPath: '/logos/lillyworks.webp', scale: 'wide' },
  { name: 'Stack Against', svgPath: '/logos/stack-against.webp', scale: 'xwide' },
];

export const writerClientLogos: LogoEntry[] = [
  { name: 'Google', svgPath: '/logos/google.webp' },
  { name: 'Elastic', svgPath: '/logos/elastic.webp' },
  { name: 'Float', svgPath: '/logos/float.webp' },
  { name: 'Scoro', svgPath: '/logos/scoro.webp' },
  { name: 'isms.online', svgPath: '/logos/isms-online.webp' },
  { name: 'Vivaldi', svgPath: '/logos/vivaldi.webp' },
  { name: 'Projul', svgPath: '/logos/projul.svg' },
  { name: 'Bullet', svgPath: '/logos/bullet.webp' },
  { name: 'Engine Yard', svgPath: '/logos/engine-yard.svg' },
  { name: 'BabelForce', svgPath: '/logos/babelforce.webp' },
  { name: 'Rally', svgPath: '/logos/rally.svg' },
  { name: 'TagTeam AI', svgPath: '/logos/tagteam-ai.webp' },
];

/** Combined export preserved for secondary surfaces that render one flat list. */
export const logos: LogoEntry[] = [...studioClientLogos, ...writerClientLogos];

export const LOGOS_FINAL = true;
