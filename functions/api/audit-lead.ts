/**
 * Cloudflare Pages Function for the /scorecard/ B2B SaaS Proof Scorecard forms.
 * Handles both Combo B capture lanes independently:
 *   1. benchmark_pdf_copy: sends one plain-style scorecard summary email to the user with Jon CC'd.
 *   2. manual_proof_audit: sends the full 18-answer teardown payload to Jon.
 *
 * Reuses the same Resend environment variables as functions/api/lead.ts:
 *   RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL.
 *
 * Optional env vars for Lane 1 automated emails:
 *   SCORECARD_FROM_EMAIL (defaults to 'Jon McGreevy <jon@bestcasestud.io>')
 *   BENCHMARK_PDF_URL    (TODO: upload the finished 300-company benchmark PDF and set this
 *                         env var in Cloudflare Pages, e.g.
 *                         https://bestcasestud.io/downloads/b2b-saas-proof-benchmarks.pdf)
 */

interface Env {
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  SCORECARD_FROM_EMAIL?: string;
  BENCHMARK_PDF_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

type AuditPayload = Record<string, string>;

const SUMMARY_FIELDS: Array<[string, string]> = [
  ['Capture lane', 'capture_lane'],
  ['Website URL', 'website_url'],
  ['Work email', 'work_email'],
  ['Newsletter opt-in', 'newsletter_opt_in'],
  ['Stage', 'stage_label'],
  ['Stage key', 'stage'],
  ['Team size', 'team_size'],
  ['Confirmed score', 'confirmed_score'],
  ['Pending points', 'pending_points'],
  ['Max score', 'max_score'],
  ['Confirmed tier', 'confirmed_tier'],
  ['CTA variant', 'cta_variant'],
  ['Results link', 'results_url'],
];

const PILLAR_FIELDS: Array<[string, string]> = [
  ['Library (max 20)', 'library_score'],
  ['Conversion (max 20)', 'conversion_score'],
  ['Craft (max 20)', 'craft_score'],
  ['AI Discoverability (max 15)', 'aid_score'],
  ['Customer video (max 25)', 'video_score'],
];

const FLAG_FIELDS: Array<[string, string]> = [
  ['zero_case_studies', 'zero_case_studies'],
  ['hidden_pricing', 'hidden_pricing'],
  ['pending_ego', 'pending_ego'],
];

function escapeHtml(value: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (c) => map[c]);
}

async function parsePayload(request: Request): Promise<AuditPayload> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const raw = (await request.json()) as Record<string, unknown>;
    const out: AuditPayload = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v !== undefined && v !== null) out[k] = String(v);
    }
    return out;
  }
  const form = await request.formData();
  const out: AuditPayload = {};
  for (const [k, v] of form.entries()) {
    out[k] = String(v);
  }
  return out;
}

function formatCellValue(key: string, value: string): string {
  const escaped = escapeHtml(value);
  if ((key === 'results_url' || key === 'website_url') && /^https?:\/\//i.test(value)) {
    return `<a href="${escaped}">${escaped}</a>`;
  }
  return escaped;
}

function renderTableRows(payload: AuditPayload, rows: Array<[string, string]>): string {
  return rows
    .filter(([, key]) => payload[key] !== undefined && payload[key] !== '')
    .map(
      ([label, key]) =>
        `<tr><td style="padding:4px 12px 4px 0;"><strong>${escapeHtml(label)}</strong></td><td style="padding:4px 0;">${formatCellValue(key, payload[key])}</td></tr>`,
    )
    .join('');
}

function renderAuditHtml(payload: AuditPayload): string {
  const questionRows: Array<[string, string]> = Array.from({ length: 18 }, (_, i) => [`Q${i + 1}`, `q${i + 1}`]);
  return [
    `<h2>B2B SaaS Proof Scorecard manual audit request</h2>`,
    `<h3>Summary</h3><table>${renderTableRows(payload, SUMMARY_FIELDS)}</table>`,
    `<h3>Pillar scores</h3><table>${renderTableRows(payload, PILLAR_FIELDS)}</table>`,
    `<h3>Flags</h3><table>${renderTableRows(payload, FLAG_FIELDS)}</table>`,
    `<h3>Answers (Q1 to Q18)</h3><table>${renderTableRows(payload, questionRows)}</table>`,
  ].join('');
}

function renderUserScorecardText(payload: AuditPayload, pdfUrl: string): string {
  const confirmed = payload.confirmed_score || '0';
  const pending = Number(payload.pending_points || '0');
  const maxScore = payload.max_score || confirmed;
  const tier = payload.confirmed_tier || 'Scored';
  const stage = payload.stage_label || payload.stage || 'B2B SaaS';

  const scoreLine =
    pending > 0
      ? `Confirmed score: ${confirmed}/100 (up to ${maxScore}/100 once we verify your Vendor Ego Ratio)`
      : `Proof Score: ${confirmed}/100`;

  const lines = [
    'Hi,',
    '',
    'Here is a clean copy of your B2B SaaS Proof Scorecard results:',
    '',
    scoreLine,
    `Tier: ${tier}`,
    `Stage: ${stage}`,
    '',
    'Pillar breakdown:',
    `- Case study library: ${payload.library_score ?? '0'}/20`,
    `- Conversion and money pages: ${payload.conversion_score ?? '0'}/20`,
    `- Story craft: ${payload.craft_score ?? '0'}/20`,
    `- AI Discoverability: ${payload.aid_score ?? '0'}/15`,
    `- Customer video: ${payload.video_score ?? '0'}/25`,
  ];

  if (payload.results_url) {
    lines.push('', 'Full interactive results link (easy to forward to your CEO or team):', payload.results_url);
  }

  if (pdfUrl) {
    lines.push('', '300-company stage benchmark PDF:', pdfUrl);
  } else {
    // TODO: set BENCHMARK_PDF_URL env var in Cloudflare Pages once the PDF is live.
    lines.push('', "I'll follow up directly with the 300-company stage benchmark PDF shortly.");
  }

  if (payload.newsletter_opt_in === 'true') {
    lines.push('', 'You also opted in to occasional updates from the 300-company study.');
  }

  lines.push(
    '',
    'Thanks for running the scorecard,',
    'Jon McGreevy',
    'Best Case Studio',
    'https://bestcasestud.io',
    '',
    'PS: Want a free manual check on your live site (JSON-LD schema, VideoObject markup, and whether your stories back up your homepage AI claims)? Just hit reply with your website URL.',
  );

  return lines.join('\n');
}

function renderUserScorecardHtml(payload: AuditPayload, pdfUrl: string): string {
  const confirmed = escapeHtml(payload.confirmed_score || '0');
  const pending = Number(payload.pending_points || '0');
  const maxScore = escapeHtml(payload.max_score || payload.confirmed_score || '0');
  const tier = escapeHtml(payload.confirmed_tier || 'Scored');
  const stage = escapeHtml(payload.stage_label || payload.stage || 'B2B SaaS');

  const scoreLine =
    pending > 0
      ? `Confirmed score: <strong>${confirmed}/100</strong> (up to ${maxScore}/100 once we verify your Vendor Ego Ratio)`
      : `Proof Score: <strong>${confirmed}/100</strong>`;

  const blocks: string[] = [
    '<p>Hi,</p>',
    '<p>Here is a clean copy of your B2B SaaS Proof Scorecard results:</p>',
    `<p>${scoreLine}<br>Tier: ${tier}<br>Stage: ${stage}</p>`,
    [
      '<p>Pillar breakdown:<br>',
      `- Case study library: ${escapeHtml(payload.library_score ?? '0')}/20<br>`,
      `- Conversion and money pages: ${escapeHtml(payload.conversion_score ?? '0')}/20<br>`,
      `- Story craft: ${escapeHtml(payload.craft_score ?? '0')}/20<br>`,
      `- AI Discoverability: ${escapeHtml(payload.aid_score ?? '0')}/15<br>`,
      `- Customer video: ${escapeHtml(payload.video_score ?? '0')}/25</p>`,
    ].join(''),
  ];

  if (payload.results_url && /^https?:\/\//i.test(payload.results_url)) {
    const safeUrl = escapeHtml(payload.results_url);
    blocks.push(
      `<p>Full interactive results link (easy to forward to your CEO or team):<br><a href="${safeUrl}">${safeUrl}</a></p>`,
    );
  }

  if (pdfUrl && /^https?:\/\//i.test(pdfUrl)) {
    const safePdfUrl = escapeHtml(pdfUrl);
    blocks.push(`<p>300-company stage benchmark PDF:<br><a href="${safePdfUrl}">${safePdfUrl}</a></p>`);
  } else {
    // TODO: set BENCHMARK_PDF_URL env var in Cloudflare Pages once the PDF is live.
    blocks.push("<p>I'll follow up directly with the 300-company stage benchmark PDF shortly.</p>");
  }

  if (payload.newsletter_opt_in === 'true') {
    blocks.push('<p>You also opted in to occasional updates from the 300-company study.</p>');
  }

  blocks.push(
    '<p>Thanks for running the scorecard,<br>Jon McGreevy<br>Best Case Studio<br><a href="https://bestcasestud.io">bestcasestud.io</a></p>',
    '<p>PS: Want a free manual check on your live site (JSON-LD schema, VideoObject markup, and whether your stories back up your homepage AI claims)? Just hit reply with your website URL.</p>',
  );

  return blocks.join('\n');
}

async function sendResendEmail(apiKey: string, body: Record<string, unknown>, label: string): Promise<void> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error(`Resend returned an error (${label})`, res.status, await res.text());
    }
  } catch (err) {
    console.error(`Email send failed (${label})`, err);
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');

  let payload: AuditPayload;
  try {
    payload = await parsePayload(request);
  } catch {
    return wantsJson
      ? Response.json({ ok: false, error: 'Could not read submission' }, { status: 400 })
      : new Response('Bad request', { status: 400 });
  }

  const lane = payload.capture_lane === 'benchmark_pdf_copy' ? 'benchmark_pdf_copy' : 'manual_proof_audit';

  if (!payload.work_email) {
    return wantsJson
      ? Response.json({ ok: false, error: 'Work email is required' }, { status: 400 })
      : new Response('Missing required fields', { status: 400 });
  }

  if (lane === 'manual_proof_audit' && !payload.website_url) {
    return wantsJson
      ? Response.json({ ok: false, error: 'Website URL and work email are required' }, { status: 400 })
      : new Response('Missing required fields', { status: 400 });
  }

  const toEmail = env.LEAD_TO_EMAIL || 'jon@bestcasestud.io';
  const fromEmail = env.LEAD_FROM_EMAIL || 'leads@bestcasestud.io';
  const scorecardFromEmail = env.SCORECARD_FROM_EMAIL || 'Jon McGreevy <jon@bestcasestud.io>';
  const pdfUrl = env.BENCHMARK_PDF_URL || '';

  const scoreSummary =
    payload.pending_points && Number(payload.pending_points) > 0
      ? `${payload.confirmed_score} (+${payload.pending_points} pending)`
      : `${payload.confirmed_score || '?'}/100`;

  if (env.RESEND_API_KEY) {
    if (lane === 'benchmark_pdf_copy') {
      const sameAsOwner =
        payload.work_email.trim().toLowerCase() === toEmail.trim().toLowerCase();
      const userEmailPayload: Record<string, unknown> = {
        from: scorecardFromEmail,
        to: payload.work_email,
        reply_to: toEmail,
        subject: `Your B2B SaaS Proof Scorecard (${scoreSummary}) + benchmark PDF`,
        text: renderUserScorecardText(payload, pdfUrl),
        html: renderUserScorecardHtml(payload, pdfUrl),
      };
      if (!sameAsOwner) {
        userEmailPayload.cc = toEmail;
      }

      await sendResendEmail(
        env.RESEND_API_KEY,
        userEmailPayload,
        'lane1-user-summary',
      );
    } else {
      await sendResendEmail(
        env.RESEND_API_KEY,
        {
          from: fromEmail,
          to: toEmail,
          reply_to: payload.work_email,
          subject: `Manual Proof Audit (${scoreSummary}): ${payload.website_url}`,
          html: renderAuditHtml(payload),
        },
        'lane2-manual-audit',
      );
    }
  } else {
    console.log(`RESEND_API_KEY not set. Scorecard submission (${lane}) captured but not emailed:`, JSON.stringify(payload));
  }

  if (wantsJson) {
    return Response.json({ ok: true });
  }
  return Response.redirect(new URL('/scorecard/', request.url).toString(), 303);
}
