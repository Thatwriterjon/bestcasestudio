import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeExternalLinks from 'rehype-external-links';

// Tags the "Best Case Studio" column in any Markdown comparison table so it can be highlighted,
// and wraps such tables in a horizontally-scrollable container for mobile. Scopes itself: only
// tables that actually contain a "Best Case Studio" header cell are touched.
function rehypeComparisonTables() {
  const getText = (n) =>
    n.type === 'text' ? n.value : (n.children || []).map(getText).join('');
  const addClass = (n, cls) => {
    n.properties = n.properties || {};
    const e = n.properties.className;
    n.properties.className = Array.isArray(e) ? [...e, cls] : e ? [e, cls] : [cls];
  };
  const findAll = (n, tag, out = []) => {
    if (n.type === 'element' && n.tagName === tag) out.push(n);
    (n.children || []).forEach((c) => findAll(c, tag, out));
    return out;
  };
  const markTable = (table) => {
    const rows = findAll(table, 'tr');
    if (!rows.length) return false;
    const headCells = (rows[0].children || []).filter((c) => c.type === 'element');
    const usIndex = headCells.findIndex((c) => /best case studio/i.test(getText(c)));
    if (usIndex === -1) return false;
    addClass(table, 'comparison-table');
    for (const row of rows) {
      const cells = (row.children || []).filter((c) => c.type === 'element');
      if (cells[usIndex]) addClass(cells[usIndex], 'col-us');
    }
    return true;
  };
  const walk = (node) => {
    if (!node.children) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (child.type === 'element' && child.tagName === 'table') {
        if (markTable(child)) {
          node.children[i] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['comparison-scroll'] },
            children: [child],
          };
        }
      } else {
        walk(child);
      }
    }
  };
  return (tree) => walk(tree);
}

// Stable per-URL <lastmod>. Blog and comparison dates are derived automatically from each
// Markdown file's frontmatter (`updated` ?? `date`) so editorial edits never drift out of sync
// with sitemap-0.xml. Static routes stay pinned to their last material change date.
function loadContentLastmod() {
  const map = {};
  const blogDir = path.resolve('src/content/blog');
  if (!fs.existsSync(blogDir)) return map;
  for (const file of fs.readdirSync(blogDir)) {
    if (!file.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8');
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) continue;
    const fm = fmMatch[1];
    const updated = fm.match(/^updated:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m)?.[1];
    const date = fm.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m)?.[1];
    const isCompare = /^comparison:\s*$/m.test(fm);
    const slug = file.replace(/\.md$/, '');
    const route = isCompare ? `/compare/${slug}/` : `/blog/${slug}/`;
    if (updated || date) map[route] = updated || date;
  }
  return map;
}

const staticLastmodByPath = {
  '/': '2026-12-22',
  '/about/': '2026-12-22',
  '/scorecard/': '2026-12-24',
  '/how-it-works/': '2026-12-21',
  '/pricing/': '2026-12-23',
  '/contact/': '2026-12-22',
  '/privacy/': '2026-12-21',
  '/examples/': '2026-12-22',
  '/examples/saasydb-leadforce-solutions/': '2026-12-22',
  '/blog/': '2026-12-23',
  '/compare/': '2026-12-23',
};

const lastmodByPath = {
  ...loadContentLastmod(),
  ...staticLastmodByPath,
};

// <video:video> sitemap entries for the example pages that embed a real customer-story YouTube
// video. Mirrors the `video` field on the matching entry in src/data/examples.ts — add here
// when a new example ships with video.
const videoByPath = {
  '/examples/saasydb-leadforce-solutions/': {
    id: 'EKD2cHGL5Us',
    title: "How LeadForce Solutions found SaaS leads that don't exist in other databases with SaasyDB",
    description:
      'How SaasyDB gave LeadForce Solutions SaaS leads that appear in no other database, feeding a 3% cold-email reply rate.',
    tag: ['B2B case study', 'SaaS lead generation'],
  },
};

export default defineConfig({
  site: 'https://bestcasestud.io',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Paid-search landing pages are noindex and shouldn't compete with the homepage in
      // organic search — keep them out of the sitemap entirely.
      filter: (page) => {
        const p = new URL(page).pathname;
        return !p.startsWith('/b2b-case-study-writer') && !p.startsWith('/typography-mockups');
      },
      serialize(item) {
        const path = new URL(item.url).pathname;
        const lastmod = lastmodByPath[path];
        if (lastmod) item.lastmod = new Date(lastmod).toISOString();
        else delete item.lastmod;

        const v = videoByPath[path];
        if (v) {
          item.video = [
            {
              thumbnail_loc: `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`,
              title: v.title,
              description: v.description,
              player_loc: `https://www.youtube.com/embed/${v.id}`,
              tag: v.tag,
            },
          ];
        }
        return item;
      },
    }),
  ],
  markdown: {
    rehypePlugins: [
      [rehypeExternalLinks, { target: '_blank', rel: ['noopener'] }],
      rehypeComparisonTables,
    ],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  // Redirects are handled by public/_redirects (Cloudflare Pages format) rather than Astro's
  // built-in redirects: config, which emits a meta-refresh HTML page in static mode. The
  // _redirects file gives a real 301 at the edge.
});
