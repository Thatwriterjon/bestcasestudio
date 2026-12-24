import {
  BENCHMARKS,
  CTA_VARIANTS,
  FIX_COPY_BANK,
  PILLARS,
  QUESTIONS,
  STAGES,
  TEAM_SIZES,
  TIERS,
  type BenchmarkKey,
  type BenchmarkRow,
  type CtaVariantId,
  type FixCopyDef,
  type PillarId,
  type PillarStatus,
  type QuestionDef,
  type QuestionId,
  type StageId,
  type StageOption,
  type TeamSizeId,
  type TierDef,
  type TierId,
} from '../data/proofScorecard.config';

export type AnswerMap = Partial<Record<QuestionId, string>>;

export interface ScorecardFlags {
  zero_case_studies: boolean;
  hidden_pricing: boolean;
  pending_ego: boolean;
}

export interface PillarResult {
  id: PillarId;
  title: string;
  shortTitle: string;
  score: number;
  maxPoints: number;
  peerMedian: number;
  status: PillarStatus;
  statusLabel: 'Weak' | 'Solid' | 'Strong';
  verdict: string;
}

export interface RankedFix {
  slot: 1 | 2 | 3;
  slotLabel: string;
  id: string;
  questionId: QuestionId;
  pointsLabel: string;
  copy: string;
}

export type PositionBand = 'below_median' | 'above_median' | 'top_25' | 'top_10';

export interface ScorecardResult {
  stage: StageOption;
  teamSizeId: TeamSizeId | null;
  teamSizeLabel: string | null;
  answersNumeric: Record<QuestionId, number>;
  selectedOptionIds: Record<QuestionId, string | null>;
  flags: ScorecardFlags;
  pillarScores: Record<PillarId, number>;
  pillars: PillarResult[];
  confirmedScore: number;
  pendingPoints: number;
  pendingLabel: string;
  maxScore: number;
  confirmedTier: TierDef;
  maxTier: TierDef;
  tierUpgradeNote: string | null;
  primaryBenchmark: BenchmarkRow;
  all300Benchmark: BenchmarkRow;
  positionBand: PositionBand;
  positionPhrase: string;
  benchmarkNarrative: string;
  topFixes: RankedFix[];
  ctaVariant: CtaVariantId;
  ctaHeading: string;
  ctaBody: string;
  ctaButtonLabel: string;
  ctaSecondaryLink?: { label: string; href: string };
}

const QUESTION_MAP = new Map<QuestionId, QuestionDef>(QUESTIONS.map((q) => [q.id, q]));
const STAGE_MAP = new Map<StageId, StageOption>(STAGES.map((s) => [s.id, s]));
const TEAM_SIZE_MAP = new Map<TeamSizeId, (typeof TEAM_SIZES)[number]>(TEAM_SIZES.map((t) => [t.id, t]));

export function isZeroCaseStudies(answers: AnswerMap): boolean {
  return answers.q1 === '0';
}

export function isZeroVideo(answers: AnswerMap): boolean {
  return answers.q16 === 'none';
}

export function getActiveQuestions(answers: AnswerMap): QuestionDef[] {
  const zeroCs = isZeroCaseStudies(answers);
  const zeroVid = isZeroVideo(answers);
  return QUESTIONS.filter((q) => {
    if (zeroCs && q.skipWhenZeroCaseStudies) return false;
    if (zeroVid && q.skipWhenZeroVideo) return false;
    return true;
  });
}

export function getTierForScore(score: number): TierDef {
  for (const tier of TIERS) {
    if (score >= tier.min && score <= tier.max) return tier;
  }
  return score >= 80 ? TIERS[TIERS.length - 1] : TIERS[0];
}

export function getPillarStatus(score: number, maxPoints: number): PillarStatus {
  const ratio = maxPoints > 0 ? score / maxPoints : 0;
  if (ratio >= 0.8) return 'strong';
  if (ratio >= 0.5) return 'solid';
  return 'weak';
}

export function getPendingLabel(pendingEgo: boolean): string {
  return pendingEgo ? 'Vendor Ego Ratio' : '';
}

function formatOneDecimal(n: number): string {
  return Number.isInteger(n) ? `${n}.0` : String(n);
}

function computePosition(
  score: number,
  benchmark: BenchmarkRow,
  peerLabel: string,
): { band: PositionBand; phrase: string } {
  if (score >= benchmark.p90) {
    return {
      band: 'top_10',
      phrase: `in the top 10% of ${peerLabel} companies (90th percentile is ${formatOneDecimal(benchmark.p90)})`,
    };
  }
  if (score >= benchmark.p75) {
    return {
      band: 'top_25',
      phrase: `in the top 25% of ${peerLabel} companies (75th percentile is ${formatOneDecimal(benchmark.p75)})`,
    };
  }
  if (score >= benchmark.median) {
    return {
      band: 'above_median',
      phrase: `above the ${peerLabel} median of ${formatOneDecimal(benchmark.median)}`,
    };
  }
  return {
    band: 'below_median',
    phrase: `below the ${peerLabel} median of ${formatOneDecimal(benchmark.median)}`,
  };
}

function buildBenchmarkNarrative(stageId: StageId, confirmedScore: number, positionPhrase: string): string {
  switch (stageId) {
    case 'seed':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} (and compare with the 38.5 median across all 300 companies we studied). Nearly half of Seed SaaS sites (48%) have zero case studies, and only 18% have customer video. Two or three named stories with video can put a small Seed team ahead of Series B competitors.`;
    case 'series_a':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} (against the 38.5 median across all 300 companies). Series A teams in our study write the freshest, most quantified stories in SaaS, yet 81% of those with customer video keep it off YouTube and 60% leave publish dates off their pages. Fixing distribution and dates is usually the fastest win at this stage.`;
    case 'series_b':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} (against the 38.5 median across all 300 companies). Series B is where customer proof tends to stall: median scores barely budge past Series A (37.5 vs 33.5), customer video actually dips to 23%, and a third of logo-wall sites still have zero case studies. Getting proof moving again here separates you fast from peers scaling outbound on thin trust.`;
    case 'series_c':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} (compared with the 38.5 median across all 300 companies). Series C is the strongest cohort in our study, with a median of 11 case studies and 40% customer video adoption, yet 46% of Series C stories still end with no CTA and 50% of homepages carry no customer quote. At this stage, conversion leaks cost more than missing volume.`;
    case 'pe':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} (compared with the 38.5 median across all 300 companies). Across our study, Private Equity sites drop sharply behind Series C: customer video falls nearly in half (22% vs 40%), pricing proof drops to 44%, and Vendor Ego hits 1.8x. Refreshing even three flagship stories with named video puts you back ahead of VC-backed challengers.`;
    case 'bootstrapped':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} across the full 300-company B2B SaaS study (median 38.5; top 25% starts at 57.2; top 10% starts at 76.0). We didn't split out bootstrapped companies as a separate cohort in this study, so we've benchmarked you against the full dataset. The buyer habits are identical: clear named stories and customer video beat bigger budgets every time.`;
    case 'pre_seed':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} across the full 300-company study (median 38.5). Because we didn't audit Pre-Seed as a separate cohort, use the Seed median of 21.0 as your first real target. Even one named customer story with a short video clip puts you ahead of almost half of funded Seed companies.`;
    case 'late_or_other':
      return `At ${confirmedScore}/100, you sit ${positionPhrase} across the full 300-company study (median 38.5). We didn't audit Series D+ or public companies as a separate cohort, so benchmark yourself against the Series C median (52.5) and the Top Proof Leader bar (80+). At enterprise scale, buyers expect named video proof, fresh dates, and zero gated PDFs.`;
  }
}

interface CandidateGap {
  fixId: string;
  questionId: QuestionId;
  pointsAtStake: number;
  orderIndex: number;
}

function selectTop3Fixes(
  answers: AnswerMap,
  numeric: Record<QuestionId, number>,
  flags: ScorecardFlags,
): RankedFix[] {
  const zeroCs = flags.zero_case_studies;
  const zeroVid = answers.q16 === 'none';
  const hiddenPricingBareDemo = flags.hidden_pricing && numeric.q7 === 0;

  const isSkipped = (qId: QuestionId): boolean => {
    const q = QUESTION_MAP.get(qId);
    if (!q) return true;
    if (zeroCs && q.skipWhenZeroCaseStudies) return true;
    if (zeroVid && q.skipWhenZeroVideo) return true;
    return false;
  };

  // Slot 1: Highest-point quick DIY fix missed (exact priority order from spec)
  const slot1Order: QuestionId[] = ['q10', 'q5', 'q4', 'q15', 'q14', 'q17', 'q6', 'q7', 'q8', 'q18'];
  let slot1FixId: string | null = null;

  for (const qId of slot1Order) {
    if (isSkipped(qId)) continue;
    if (qId === 'q6' && answers.q6 !== 'no_proof') continue; // only if user picked No proof
    if (qId === 'q7' && hiddenPricingBareDemo) continue; // reserved for special Slot 3 trigger
    if (numeric[qId] === 0) {
      slot1FixId = qId;
      break;
    }
  }

  // Slot 2: Biggest high-impact proof leak
  const highImpactPool: CandidateGap[] = [];
  const addIfEligible = (qId: QuestionId, fixId: string, pointsAtStake: number, orderIndex: number) => {
    if (isSkipped(qId)) return;
    if (pointsAtStake <= 0) return;
    highImpactPool.push({ fixId, questionId: qId, pointsAtStake, orderIndex });
  };

  // Q16 Customer video
  if (answers.q16 === 'none') {
    addIfEligible('q16', 'q16_none', 18, 0);
  } else if (answers.q16 === '1') {
    addIfEligible('q16', 'q16_one', 6, 0);
  }
  // Q1 Library volume
  if (answers.q1 === '0') {
    addIfEligible('q1', 'q1_zero', 12, 1);
  } else if (answers.q1 === '1_3') {
    addIfEligible('q1', 'q1_1_3', 8, 1);
  } else if (answers.q1 === '4_11') {
    addIfEligible('q1', 'q1_4_11', 4, 1);
  }
  // Q13 Ungated HTML
  if (numeric.q13 === 0) addIfEligible('q13', 'q13', 6, 2);
  // Q12 Vendor Ego (only confirmed No, not Not sure)
  if (answers.q12 === 'no') addIfEligible('q12', 'q12', 6, 3);
  // Q2 Named interviewees
  if (numeric.q2 === 0) addIfEligible('q2', 'q2', 4, 4);
  // Q3 Freshness
  if (numeric.q3 === 0) addIfEligible('q3', 'q3', 4, 5);
  // Q9 Quantified results
  if (numeric.q9 === 0) addIfEligible('q9', 'q9', 4, 6);
  // Q11 Direct quotes
  if (numeric.q11 === 0) addIfEligible('q11', 'q11', 4, 7);

  highImpactPool.sort((a, b) => b.pointsAtStake - a.pointsAtStake || a.orderIndex - b.orderIndex);
  const slot2Candidate = highImpactPool.find((c) => c.fixId !== slot1FixId) ?? null;
  const slot2FixId = slot2Candidate ? slot2Candidate.fixId : null;

  // Slot 3: Second-biggest remaining gap (with special hidden_pricing + Q7 = 0 override)
  let slot3FixId: string | null = null;
  if (hiddenPricingBareDemo) {
    slot3FixId = 'hidden_pricing_bare_demo';
  } else {
    const usedIds = new Set<string>([slot1FixId, slot2FixId].filter((x): x is string => Boolean(x)));
    const remainingPool: CandidateGap[] = [...highImpactPool.filter((c) => !usedIds.has(c.fixId))];

    const diyPoints: Record<string, number> = {
      q10: 6,
      q5: 5,
      q4: 5,
      q15: 5,
      q14: 4,
      q17: 4,
      q6: 4,
      q7: 3,
      q8: 3,
      q18: 3,
    };

    slot1Order.forEach((qId, idx) => {
      if (usedIds.has(qId) || isSkipped(qId)) return;
      if (qId === 'q6' && answers.q6 !== 'no_proof') return;
      if (numeric[qId] === 0) {
        remainingPool.push({
          fixId: qId,
          questionId: qId,
          pointsAtStake: diyPoints[qId] ?? 0,
          orderIndex: 100 + idx,
        });
      }
    });

    remainingPool.sort((a, b) => b.pointsAtStake - a.pointsAtStake || a.orderIndex - b.orderIndex);
    slot3FixId = remainingPool[0]?.fixId ?? null;
  }

  const slots: Array<{ slot: 1 | 2 | 3; slotLabel: string; fixId: string | null }> = [
    { slot: 1, slotLabel: 'Quick DIY fix', fixId: slot1FixId },
    { slot: 2, slotLabel: 'High-impact proof leak', fixId: slot2FixId },
    {
      slot: 3,
      slotLabel: hiddenPricingBareDemo ? 'High-priority conversion leak' : 'Next biggest gap',
      fixId: slot3FixId,
    },
  ];

  const out: RankedFix[] = [];
  for (const s of slots) {
    if (!s.fixId) continue;
    const def: FixCopyDef | undefined = FIX_COPY_BANK[s.fixId];
    if (!def) continue;
    out.push({
      slot: s.slot,
      slotLabel: s.slotLabel,
      id: def.id,
      questionId: def.questionId,
      pointsLabel: def.pointsLabel,
      copy: def.copy,
    });
  }
  return out;
}

export function computeScorecardResult(
  stageId: StageId,
  answers: AnswerMap,
  teamSizeId: TeamSizeId | null = null,
): ScorecardResult {
  const stage = STAGE_MAP.get(stageId) ?? STAGES[0];
  const zeroCs = isZeroCaseStudies(answers);
  const zeroVid = isZeroVideo(answers);

  const answersNumeric = {} as Record<QuestionId, number>;
  const selectedOptionIds = {} as Record<QuestionId, string | null>;

  let pendingEgo = false;
  let hiddenPricing = false;

  for (const q of QUESTIONS) {
    const skipped = (zeroCs && Boolean(q.skipWhenZeroCaseStudies)) || (zeroVid && Boolean(q.skipWhenZeroVideo));
    if (skipped) {
      answersNumeric[q.id] = 0;
      selectedOptionIds[q.id] = null;
      continue;
    }

    const chosenId = answers[q.id];
    const opt = q.options.find((o) => o.id === chosenId);
    answersNumeric[q.id] = opt ? opt.points : 0;
    selectedOptionIds[q.id] = opt ? opt.id : null;

    if (opt?.flag === 'pending_ego') pendingEgo = true;
    if (opt?.flag === 'hidden_pricing') hiddenPricing = true;
  }

  const flags: ScorecardFlags = {
    zero_case_studies: zeroCs,
    hidden_pricing: hiddenPricing,
    pending_ego: pendingEgo,
  };

  const pillarScores: Record<PillarId, number> = {
    library: answersNumeric.q1 + answersNumeric.q2 + answersNumeric.q3,
    conversion: answersNumeric.q4 + answersNumeric.q5 + answersNumeric.q6 + answersNumeric.q7 + answersNumeric.q8,
    craft: answersNumeric.q9 + answersNumeric.q10 + answersNumeric.q11 + answersNumeric.q12,
    aid: answersNumeric.q13 + answersNumeric.q14 + answersNumeric.q15,
    video: answersNumeric.q16 + answersNumeric.q17 + answersNumeric.q18,
  };

  const confirmedScore =
    pillarScores.library +
    pillarScores.conversion +
    pillarScores.craft +
    pillarScores.aid +
    pillarScores.video;

  const pendingPoints = pendingEgo ? 6 : 0;
  const maxScore = confirmedScore + pendingPoints;
  const pendingLabel = getPendingLabel(pendingEgo);

  const confirmedTier = getTierForScore(confirmedScore);
  const maxTier = getTierForScore(maxScore);

  const tierRank: Record<TierId, number> = {
    invisible: 0,
    average: 1,
    contender: 2,
    leader: 3,
  };

  const tierUpgradeNote =
    pendingEgo && tierRank[maxTier.id] > tierRank[confirmedTier.id]
      ? `Verifying those 6 pending points could move you up into the ${maxTier.label} tier.`
      : null;

  const primaryBenchmarkKey: BenchmarkKey = stage.primaryBenchmarkKey;
  const primaryBenchmark = BENCHMARKS[primaryBenchmarkKey];
  const all300Benchmark = BENCHMARKS.all_300;

  const { band: positionBand, phrase: positionPhrase } = computePosition(
    confirmedScore,
    primaryBenchmark,
    stage.peerLabel,
  );

  const benchmarkNarrative = buildBenchmarkNarrative(stage.id, confirmedScore, positionPhrase);

  const statusLabels: Record<PillarStatus, 'Weak' | 'Solid' | 'Strong'> = {
    weak: 'Weak',
    solid: 'Solid',
    strong: 'Strong',
  };

  const pillars: PillarResult[] = PILLARS.map((p) => {
    const score = pillarScores[p.id];
    const status = getPillarStatus(score, p.maxPoints);
    const verdict =
      p.id === 'video' && status === 'weak' && score > 0
        ? 'One customer video is a start, though adding a second story plus YouTube and transcripts unlocks the full pillar.'
        : p.verdicts[status];
    return {
      id: p.id,
      title: p.title,
      shortTitle: p.shortTitle,
      score,
      maxPoints: p.maxPoints,
      peerMedian: primaryBenchmark.pillars[p.id].median,
      status,
      statusLabel: statusLabels[status],
      verdict,
    };
  });

  const topFixes = selectTop3Fixes(answers, answersNumeric, flags);

  let ctaVariant: CtaVariantId;
  let ctaBody: string;
  if (pendingEgo) {
    ctaVariant = 'verify_pending';
    ctaBody =
      "You left 6 points unverified (your Vendor Ego Ratio). Drop your website URL and work email below and I'll run a quick manual check on your live site, verify your exact Proof Score, and check three technical things this scorecard skips: your JSON-LD schema, VideoObject markup, and whether your stories back up your homepage AI claims. No sales pitch attached.";
  } else if (confirmedScore < 60) {
    ctaVariant = 'under_60';
    ctaBody =
      "Start with the quick DIY fix above this week. If customer video or fresh named stories are what's holding your score back, Best Case Studio handles the whole thing for $4,500 per Video case study (or $12,000 for a 3-Story Pack, no retainer): written story, edited video, social pack, and launch checklist delivered in 28 days.";
  } else {
    ctaVariant = 'over_60';
    ctaBody =
      "You're beating the majority of the 300 companies we studied. If you want to push past 80 into Top Proof Leader territory, drop your URL and I'll manually check three technical things this scorecard skips: your JSON-LD schema, VideoObject markup, and whether your stories back up your homepage AI claims.";
  }

  const ctaDef = CTA_VARIANTS[ctaVariant];
  const teamSizeObj = teamSizeId ? TEAM_SIZE_MAP.get(teamSizeId) ?? null : null;

  return {
    stage,
    teamSizeId: teamSizeObj ? teamSizeObj.id : null,
    teamSizeLabel: teamSizeObj ? teamSizeObj.label : null,
    answersNumeric,
    selectedOptionIds,
    flags,
    pillarScores,
    pillars,
    confirmedScore,
    pendingPoints,
    pendingLabel,
    maxScore,
    confirmedTier,
    maxTier,
    tierUpgradeNote,
    primaryBenchmark,
    all300Benchmark,
    positionBand,
    positionPhrase,
    benchmarkNarrative,
    topFixes,
    ctaVariant,
    ctaHeading: ctaDef.heading,
    ctaBody,
    ctaButtonLabel: ctaDef.buttonLabel,
    ctaSecondaryLink: ctaDef.secondaryLink,
  };
}

/**
 * Compact URL state serialization for zero-backend shareable results links.
 * Format: ?s=<stageId>&a=<18-char option index string>[&t=<teamSizeId>]
 */
export function encodeShareParams(
  stageId: StageId,
  answers: AnswerMap,
  teamSizeId: TeamSizeId | null,
): string {
  const zeroCs = isZeroCaseStudies(answers);
  const zeroVid = isZeroVideo(answers);

  const chars = QUESTIONS.map((q) => {
    const skipped = (zeroCs && Boolean(q.skipWhenZeroCaseStudies)) || (zeroVid && Boolean(q.skipWhenZeroVideo));
    if (skipped) return '-';
    const optId = answers[q.id];
    const idx = q.options.findIndex((o) => o.id === optId);
    return idx >= 0 ? String(idx) : '-';
  });

  const params = new URLSearchParams();
  params.set('s', stageId);
  if (teamSizeId) params.set('t', teamSizeId);
  params.set('a', chars.join(''));
  return params.toString();
}

export function decodeShareParams(search: string): {
  stageId: StageId;
  teamSizeId: TeamSizeId | null;
  answers: AnswerMap;
} | null {
  const params = new URLSearchParams(search.replace(/&amp;/gi, '&'));
  const s = params.get('s') as StageId | null;
  const a = params.get('a');
  const t = params.get('t') as TeamSizeId | null;

  if (!s || !STAGE_MAP.has(s)) return null;
  if (!a || a.length !== QUESTIONS.length) return null;

  const teamSizeId = t && TEAM_SIZE_MAP.has(t) ? t : null;
  const answers: AnswerMap = {};

  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i];
    const ch = a[i];
    if (ch === '-') continue;
    const idx = Number.parseInt(ch, 10);
    if (Number.isNaN(idx) || idx < 0 || idx >= q.options.length) return null;
    answers[q.id] = q.options[idx].id;
  }

  // Validate that every active (non-skipped) question has a valid answer
  const active = getActiveQuestions(answers);
  for (const q of active) {
    if (!answers[q.id]) return null;
  }

  return { stageId: s, teamSizeId, answers };
}
