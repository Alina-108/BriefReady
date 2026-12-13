/**
 * Computes a structured before-vs-after diff between a previous brief snapshot
 * and the current updated brief (Improvement 3: Version Diffing).
 */

function normalizeKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function diffByLabel(prevList = [], nextList = [], getLabel) {
  const prevKeys = new Set(prevList.map((item) => normalizeKey(getLabel(item))));
  const nextKeys = new Set(nextList.map((item) => normalizeKey(getLabel(item))));

  const added = nextList.filter((item) => !prevKeys.has(normalizeKey(getLabel(item))));
  const resolved = prevList.filter((item) => !nextKeys.has(normalizeKey(getLabel(item))));

  return { added, resolved };
}

export function computeBriefDiff(previousBrief, currentBrief) {
  if (!previousBrief || !currentBrief) return null;

  const prevConfirmed = previousBrief.confirmedRequirements || [];
  const nextConfirmed = currentBrief.confirmedRequirements || [];

  const prevUnclear = previousBrief.unclearRequirements || [];
  const nextUnclear = currentBrief.unclearRequirements || [];

  const prevMissing = previousBrief.missingInformation || [];
  const nextMissing = currentBrief.missingInformation || [];

  const prevDeliverables = previousBrief.deliverables || [];
  const nextDeliverables = currentBrief.deliverables || [];

  const prevPages = previousBrief.projectMap?.pages || [];
  const nextPages = currentBrief.projectMap?.pages || [];

  const confirmedDiff = diffByLabel(prevConfirmed, nextConfirmed, (i) => i.title);
  const unclearDiff = diffByLabel(prevUnclear, nextUnclear, (i) => i.originalWording || i.title);
  const missingDiff = diffByLabel(prevMissing, nextMissing, (i) => i.title);
  const deliverablesDiff = diffByLabel(prevDeliverables, nextDeliverables, (i) => i.name);
  const pagesDiff = diffByLabel(prevPages, nextPages, (i) => i.name);

  return {
    clarity: {
      before: previousBrief.clarityLevel || 'Unknown',
      after: currentBrief.clarityLevel || 'Unknown',
      improved: previousBrief.clarityLevel !== currentBrief.clarityLevel,
    },
    counts: {
      confirmed: {
        before: prevConfirmed.length,
        after: nextConfirmed.length,
        delta: nextConfirmed.length - prevConfirmed.length,
      },
      unclear: {
        before: prevUnclear.length,
        after: nextUnclear.length,
        delta: nextUnclear.length - prevUnclear.length,
      },
      missing: {
        before: prevMissing.length,
        after: nextMissing.length,
        delta: nextMissing.length - prevMissing.length,
      },
      pages: {
        before: prevPages.length,
        after: nextPages.length,
        delta: nextPages.length - prevPages.length,
      },
    },
    newlyConfirmed: confirmedDiff.added,
    resolvedUnclear: unclearDiff.resolved,
    resolvedMissing: missingDiff.resolved,
    addedDeliverables: deliverablesDiff.added,
    addedPages: pagesDiff.added,
  };
}
