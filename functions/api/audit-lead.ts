/**
 * Cloudflare Pages Function for the /scorecard/ B2B SaaS Proof Scorecard optional manual audit form.
 * Reuses the same Resend environment variables as functions/api/lead.ts:
 *   RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL.
 */

interface Env {
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

type AuditPayload = Record<string, string>;

const SUMMARY_FIELDS: Array<[string, string]> = [
  ['Website URL', 'website_url'],
  ['Work email', 'work_email'],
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

function renderTableRows(payload: AuditPayload, rows: Array<[string, string]>): string {
  return rows
    .filter(([, key]) => payload[key] !== undefined && payload[key] !== '')
    .map(
      ([label, key]) =>
        `<tr><td style="padding:4px 12px 4px 0;"><strong>${escapeHtml(label)}</strong></td><td style="padding:4px 0;">${escapeHtml(payload[key])}</td></tr>`,
    )
    .join('');
}

function renderAuditHtml(payload: AuditPayload): string {
  const questionRows: Array<[string, string]> = Array.from({ length: 18 }, (_, i) => [`Q${i + 1}`, `q${i + 1}`]);
  return [
    `<h2>B2B SaaS Proof Scorecard submission</h2>`,
    `<h3>Summary</h3><table>${renderTableRows(payload, SUMMARY_FIELDS)}</table>`,
    `<h3>Pillar scores</h3><table>${renderTableRows(payload, PILLAR_FIELDS)}</table>`,
    `<h3>Flags</h3><table>${renderTableRows(payload, FLAG_FIELDS)}</table>`,
    `<h3>Answers (Q1 to Q18)</h3><table>${renderTableRows(payload, questionRows)}</table>`,
  ].join('');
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

  if (!payload.website_url || !payload.work_email) {
    return wantsJson
      ? Response.json({ ok: false, error: 'Website URL and work email are required' }, { status: 400 })
      : new Response('Missing required fields', { status: 400 });
  }

  const toEmail = env.LEAD_TO_EMAIL || 'jon@bestcasestud.io';
  const fromEmail = env.LEAD_FROM_EMAIL || 'leads@bestcasestud.io';
  const scoreSummary = payload.pending_points && Number(payload.pending_points) > 0
    ? `${payload.confirmed_score} (+${payload.pending_points} pending)`
    : `${payload.confirmed_score || '?'}/100`;

  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: toEmail,
          reply_to: payload.work_email,
          subject: `Proof Scorecard (${scoreSummary}): ${payload.website_url}`,
          html: renderAuditHtml(payload),
        }),
      });
      if (!res.ok) {
        console.error('Resend returned an error', res.status, await res.text());
      }
    } catch (err) {
      console.error('Audit lead email send failed', err);
    }
  } else {
    console.log('RESEND_API_KEY not set. Audit lead captured but not emailed:', JSON.stringify(payload));
  }

  if (wantsJson) {
    return Response.json({ ok: true });
  }
  return Response.redirect(new URL('/scorecard/', request.url).toString(), 303);
}
