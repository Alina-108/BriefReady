import { normalizeText, jaccardSimilarity } from '../utils/textNormalizer.js';

const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };

/**
 * Programmatically verify that an evidence quote truly exists in the original request.
 * Supports:
 *  1. Exact case-insensitive substring match
 *  2. Punctuation/whitespace/smart-quote normalized contiguous match
 *  3. Ellipsis-separated fragments ("part one ... part two") if every fragment appears in order
 */
export function verifyEvidenceQuote(originalRequest, quote) {
  if (!originalRequest || !quote || typeof quote !== 'string') {
    return { verified: false, matchType: 'unverified', matchedText: null };
  }

  const trimmedQuote = quote.trim().replace(/^["'\u201C\u201D]+|["'\u201C\u201D]+$/g, '').trim();
  if (trimmedQuote.length < 2) {
    return { verified: false, matchType: 'unverified', matchedText: null };
  }

  // 1. Exact case-insensitive match
  const lowerOrig = originalRequest.toLowerCase();
  const lowerQuote = trimmedQuote.toLowerCase();
  const exactIndex = lowerOrig.indexOf(lowerQuote);
  if (exactIndex !== -1) {
    return {
      verified: true,
      matchType: 'exact',
      matchedText: originalRequest.slice(exactIndex, exactIndex + trimmedQuote.length),
    };
  }

  // 2. Normalized contiguous match (handles whitespace, punctuation, hyphen/quote differences)
  const normOrig = normalizeText(originalRequest);
  const normQuote = normalizeText(trimmedQuote);
  if (normQuote.length >= 2 && normOrig.includes(normQuote)) {
    return {
      verified: true,
      matchType: 'normalized',
      matchedText: trimmedQuote,
    };
  }

  // 3. Ellipsis fragment check ("foo ... bar") — every fragment must match in order
  if (trimmedQuote.includes('...') || trimmedQuote.includes('\u2026')) {
    const parts = trimmedQuote
      .split(/\.\.\.|\u2026/)
      .map((part) => normalizeText(part))
      .filter((part) => part.length >= 2);

    if (parts.length >= 2) {
      let cursor = 0;
      let allMatched = true;
      for (const part of parts) {
        const idx = normOrig.indexOf(part, cursor);
        if (idx === -1) {
          allMatched = false;
          break;
        }
        cursor = idx + part.length;
      }
      if (allMatched) {
        return {
          verified: true,
          matchType: 'fragment',
          matchedText: trimmedQuote,
        };
      }
    }
  }

  return { verified: false, matchType: 'unverified', matchedText: null };
}

/**
 * Deduplicate an array of items based on normalized key text & Jaccard similarity.
 */
function deduplicateItems(items, getComparisonText, threshold = 0.72) {
  const unique = [];
  let removed = 0;

  for (const item of items) {
    const candidateText = getComparisonText(item);
    const isDuplicate = unique.some((existing) => {
      const existingText = getComparisonText(existing);
      return jaccardSimilarity(existingText, candidateText) >= threshold;
    });

    if (isDuplicate) {
      removed += 1;
    } else {
      unique.push(item);
    }
  }

  return { items: unique, removed };
}

/**
 * Deterministic contradiction / tension heuristics to complement AI detection.
 */
function detectHeuristicContradictions(originalRequest, existingContradictions = []) {
  const norm = normalizeText(originalRequest);
  const detected = [...existingContradictions];

  const hasFastTimeline = /\b(quickly|asap|urgent|urgently|right away|tomorrow|few days|this week|fast turnaround)\b/.test(norm);
  const hasComplexScope =
    /\b(e commerce|ecommerce|online store|shopping|marketplace|booking|payments|checkout|inventory|multi vendor|admin dashboard|mobile app)\b/.test(
      norm
    );

  if (hasFastTimeline && hasComplexScope) {
    const alreadyNoted = detected.some((c) =>
      /\b(quick|timeline|deadline|fast|speed|scope)\b/i.test(`${c.title} ${c.description}`)
    );
    if (!alreadyNoted) {
      detected.push({
        title: 'Speed vs. Project Scope Tension',
        description:
          'The request asks for the project to be completed quickly while also involving multi-step features. Without confirming a realistic deadline and must-have scope, quality or timeline expectations may clash.',
        involvedPhrases: [
          ...(originalRequest.match(/\b(quickly|asap|urgent|fast)\b/gi) || ['quickly']),
        ],
        recommendation:
          'Clarify the target launch date and agree on a Phase 1 (must-have) feature list first.',
      });
    }
  }

  const hasSimpleClaim = /\b(simple|minimal|basic|small|one page|single page)\b/.test(norm);
  const hasManyComplexTerms =
    (norm.match(/\b(payment|checkout|booking|account|login|dashboard|tracking|chat|ai|notification|inventory|admin)\b/g) || [])
      .length >= 3;

  if (hasSimpleClaim && hasManyComplexTerms) {
    const alreadyNoted = detected.some((c) =>
      /\b(simple|minimal|basic|complex|feature)\b/i.test(`${c.title} ${c.description}`)
    );
    if (!alreadyNoted) {
      detected.push({
        title: '"Simple" Expectation vs. Multiple Interactive Features',
        description:
          'The request describes the project as simple/minimal while also mentioning multiple interactive capabilities. "Simple" may refer to visual appearance rather than technical complexity.',
        involvedPhrases: ['simple / minimal'],
        recommendation:
          'Confirm whether "simple" means a clean visual design or a reduced feature set.',
      });
    }
  }

  return detected;
}

/**
 * Full backend post-processing and programmatic evidence verification pipeline.
 */
export function verifyAndEnrichAnalysis(rawAnalysis, originalRequest) {
  let duplicatesRemoved = 0;
  let downgradedCount = 0;
  let verifiedConfirmedCount = 0;
  let verifiedUnclearCount = 0;
  let unverifiedUnclearCount = 0;

  // 1. Verify Confirmed requirements strictly against originalRequest
  const verifiedConfirmed = [];
  const downgradedToUnclear = [];

  for (const item of rawAnalysis.confirmedRequirements || []) {
    const check = verifyEvidenceQuote(originalRequest, item.evidenceQuote);
    if (check.verified) {
      verifiedConfirmedCount += 1;
      verifiedConfirmed.push({
        ...item,
        evidenceQuote: check.matchedText || item.evidenceQuote,
        verificationStatus: 'verified',
        matchType: check.matchType,
      });
    } else {
      // NEVER display unverified items as Confirmed — downgrade & flag for review!
      downgradedCount += 1;
      downgradedToUnclear.push({
        originalWording: item.evidenceQuote || item.title,
        title: `Needs confirmation: ${item.title}`,
        whyItIsUnclear:
          'BriefReady could not match this requirement directly to an exact phrase in the original client request, so it was moved out of Confirmed for your review.',
        whatNeedsClarification: `Confirm with the client whether "${item.title}" is actually required. (${item.simpleExplanation})`,
        possibleInterpretations: [
          'Include this as a confirmed requirement after checking with the client',
          'Treat this as an optional future phase',
          'Remove it if the client did not intend it',
        ],
        evidenceQuote: item.evidenceQuote,
        verificationStatus: 'flagged_unverified',
        downgradedFromConfirmed: true,
      });
    }
  }

  // 2. Verify Unclear requirements against originalRequest
  const processedUnclear = [];
  for (const item of rawAnalysis.unclearRequirements || []) {
    const primaryQuote = item.evidenceQuote || item.originalWording;
    const check = verifyEvidenceQuote(originalRequest, primaryQuote);
    const fallbackCheck = !check.verified
      ? verifyEvidenceQuote(originalRequest, item.originalWording)
      : check;

    if (fallbackCheck.verified) {
      verifiedUnclearCount += 1;
      processedUnclear.push({
        ...item,
        evidenceQuote: fallbackCheck.matchedText || primaryQuote,
        verificationStatus: 'verified',
        matchType: fallbackCheck.matchType,
        downgradedFromConfirmed: false,
      });
    } else {
      unverifiedUnclearCount += 1;
      processedUnclear.push({
        ...item,
        verificationStatus: 'flagged_unverified',
        matchType: 'unverified',
        downgradedFromConfirmed: false,
      });
    }
  }

  // Combine verified unclear items with any downgraded items
  const allUnclear = [...processedUnclear, ...downgradedToUnclear];

  // 3. Deduplicate each requirement list
  const dedupConfirmed = deduplicateItems(
    verifiedConfirmed,
    (item) => `${item.title} ${item.simpleExplanation}`,
    0.72
  );
  duplicatesRemoved += dedupConfirmed.removed;

  const dedupUnclear = deduplicateItems(
    allUnclear,
    (item) => `${item.originalWording} ${item.title}`,
    0.72
  );
  duplicatesRemoved += dedupUnclear.removed;

  const dedupMissing = deduplicateItems(
    rawAnalysis.missingInformation || [],
    (item) => `${item.title} ${item.explanation}`,
    0.72
  );
  duplicatesRemoved += dedupMissing.removed;

  // 4. Deduplicate & priority-sort Clarification Questions (HIGH -> MEDIUM -> LOW)
  const dedupQuestions = deduplicateItems(
    rawAnalysis.clarificationQuestions || [],
    (item) => item.question,
    0.72
  );
  duplicatesRemoved += dedupQuestions.removed;

  const sortedQuestions = [...dedupQuestions.items].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3)
  );

  // 5. Verify Deliverables: only allow 'requested' if backed by verified evidence or verified confirmed req
  const verifiedConfirmedText = dedupConfirmed.items
    .map((c) => `${c.title} ${c.evidenceQuote}`)
    .join(' ');

  const checkedDeliverables = (rawAnalysis.deliverables || []).map((del) => {
    let source = del.source;
    let verifiedQuote = '';

    if (source === 'requested') {
      const check = verifyEvidenceQuote(originalRequest, del.evidenceQuote);
      if (check.verified) {
        verifiedQuote = check.matchedText || del.evidenceQuote;
      } else if (jaccardSimilarity(del.name, verifiedConfirmedText) >= 0.25) {
        // Deliverable directly reflects verified confirmed requirement(s)
        verifiedQuote = del.evidenceQuote || '';
      } else {
        // Safeguard: never mark unverified AI deliverable as explicitly requested
        source = 'suggested';
        verifiedQuote = '';
      }
    }

    return {
      ...del,
      source,
      evidenceQuote: verifiedQuote,
      completed: false,
    };
  });

  const dedupDeliverables = deduplicateItems(
    checkedDeliverables,
    (item) => item.name,
    0.75
  );
  duplicatesRemoved += dedupDeliverables.removed;

  // Sort deliverables so explicitly requested items appear before suggested items
  const sortedDeliverables = [...dedupDeliverables.items].sort((a, b) => {
    if (a.source === b.source) return 0;
    return a.source === 'requested' ? -1 : 1;
  });

  // 6. Contradiction detection (AI + deterministic heuristics)
  const contradictions = detectHeuristicContradictions(
    originalRequest,
    rawAnalysis.contradictions || []
  );

  const dedupContradictions = deduplicateItems(
    contradictions,
    (item) => `${item.title} ${item.description}`,
    0.7
  );
  duplicatesRemoved += dedupContradictions.removed;

  // 7. Assign stable IDs for inline editing in Brief Studio
  const confirmedWithIds = dedupConfirmed.items.map((item, idx) => ({
    id: `conf-${idx + 1}`,
    ...item,
  }));

  const unclearWithIds = dedupUnclear.items.map((item, idx) => ({
    id: `unc-${idx + 1}`,
    ...item,
  }));

  const missingWithIds = dedupMissing.items.map((item, idx) => ({
    id: `miss-${idx + 1}`,
    ...item,
  }));

  const questionsWithIds = sortedQuestions.map((item, idx) => ({
    id: `q-${idx + 1}`,
    ...item,
  }));

  const deliverablesWithIds = sortedDeliverables.map((item, idx) => ({
    id: `del-${idx + 1}`,
    ...item,
  }));

  const assumptionsWithIds = (rawAnalysis.assumptionsAndDecisions || []).map((item, idx) => ({
    id: `assump-${idx + 1}`,
    ...item,
  }));

  const contradictionsWithIds = dedupContradictions.items.map((item, idx) => ({
    id: `contra-${idx + 1}`,
    ...item,
  }));

  const techWithIds = (rawAnalysis.technicalConsiderations || []).map((item, idx) => ({
    id: `tech-${idx + 1}`,
    ...item,
  }));

  // 8. Build verified/fallback Visual Project Map (pages + userFlow)
  const rawPages = rawAnalysis.projectMap?.pages || [];
  const rawFlow = rawAnalysis.projectMap?.userFlow || [];

  const normalizedPages = (
    rawPages.length > 0
      ? rawPages
      : [
          {
            name: 'Home / Overview',
            purpose: 'Introduces the project and guides visitors to the main action.',
            keyElements: ['Hero section', 'Main navigation', 'Primary call to action'],
            status: 'suggested',
          },
          ...deliverablesWithIds.slice(0, 3).map((d) => ({
            name: d.name,
            purpose: d.simpleExplanation,
            keyElements: [d.source === 'requested' ? 'Client-requested view' : 'Suggested screen'],
            status: d.source === 'requested' ? 'confirmed' : 'suggested',
          })),
        ]
  ).map((page, idx) => ({
    id: `page-${idx + 1}`,
    name: page.name,
    purpose: page.purpose,
    keyElements: Array.isArray(page.keyElements) ? page.keyElements.slice(0, 4) : [],
    status:
      page.status === 'confirmed' && confirmedWithIds.length > 0 ? 'confirmed' : 'suggested',
  }));

  const normalizedFlow = (
    rawFlow.length > 0
      ? rawFlow
      : normalizedPages.slice(0, -1).map((page, idx) => ({
          from: page.name,
          to: normalizedPages[idx + 1].name,
          action: 'Continues to next step',
        }))
  ).map((step, idx) => ({
    id: `flow-${idx + 1}`,
    step: idx + 1,
    from: step.from,
    to: step.to,
    action: step.action,
  }));

  return {
    projectTitle: rawAnalysis.projectTitle,
    projectCategory: rawAnalysis.projectCategory,
    clarityLevel: rawAnalysis.clarityLevel,
    projectOverview: rawAnalysis.projectOverview,
    projectObjective: rawAnalysis.projectObjective,
    originalRequest,
    confirmedRequirements: confirmedWithIds,
    unclearRequirements: unclearWithIds,
    missingInformation: missingWithIds,
    clarificationQuestions: questionsWithIds,
    deliverables: deliverablesWithIds,
    assumptionsAndDecisions: assumptionsWithIds,
    contradictions: contradictionsWithIds,
    technicalConsiderations: techWithIds,
    projectMap: {
      pages: normalizedPages,
      userFlow: normalizedFlow,
    },
    verificationSummary: {
      verifiedConfirmedCount: confirmedWithIds.length,
      verifiedUnclearCount,
      unverifiedUnclearCount,
      downgradedCount,
      duplicatesRemoved,
      contradictionsCount: contradictionsWithIds.length,
      totalEvidenceChecked:
        verifiedConfirmedCount + downgradedCount + verifiedUnclearCount + unverifiedUnclearCount,
    },
    generatedAt: new Date().toISOString(),
  };
}
