/**
 * Formats live, user-edited Brief Studio state into clean copyable text.
 * Always reads the latest edits from state — never stale AI output.
 */

export function formatConfirmedSection(brief, viewMode = 'client') {
  const lines = ['WHAT WE UNDERSTOOD ABOUT YOUR PROJECT (CONFIRMED REQUIREMENTS)', ''];
  if (!brief.confirmedRequirements?.length) {
    lines.push('No confirmed requirements listed yet.');
    return lines.join('\n');
  }

  brief.confirmedRequirements.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.title}`);
    lines.push(
      `   ${viewMode === 'developer' && item.developerDetail ? item.developerDetail : item.simpleExplanation}`
    );
    if (item.evidenceQuote) {
      lines.push(`   Evidence: "${item.evidenceQuote}" (${item.verificationStatus === 'verified' ? 'Verified' : 'Edited/Review'})`);
    }
  });
  return lines.join('\n');
}

export function formatUnclearSection(brief) {
  const lines = ['WHAT NEEDS CLARIFICATION (UNCLEAR REQUIREMENTS)', ''];
  if (!brief.unclearRequirements?.length) {
    lines.push('No unclear wording flagged.');
    return lines.join('\n');
  }

  brief.unclearRequirements.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.title} (Original wording: "${item.originalWording}")`);
    lines.push(`   Why it needs clarity: ${item.whyItIsUnclear}`);
    lines.push(`   To clarify: ${item.whatNeedsClarification}`);
    if (item.answer?.trim()) {
      lines.push(`   Client clarification: ${item.answer.trim()}`);
    }
    if (item.possibleInterpretations?.length) {
      lines.push(`   Possible options: ${item.possibleInterpretations.join(' | ')}`);
    }
  });
  return lines.join('\n');
}

export function formatMissingSection(brief) {
  const lines = ['WHAT WE STILL NEED TO KNOW (MISSING INFORMATION)', ''];
  if (!brief.missingInformation?.length) {
    lines.push('No missing decisions identified.');
    return lines.join('\n');
  }

  brief.missingInformation.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.title}${item.category ? ` [${item.category}]` : ''}`);
    lines.push(`   ${item.explanation}`);
    if (item.answer?.trim()) {
      lines.push(`   Client decision: ${item.answer.trim()}`);
    }
    if (item.whyItMatters) {
      lines.push(`   Why it matters: ${item.whyItMatters}`);
    }
  });
  return lines.join('\n');
}

export function formatQuestionsSection(brief) {
  const lines = ['PRIORITY-BASED CLARIFICATION QUESTIONS', ''];
  if (!brief.clarificationQuestions?.length) {
    lines.push('No clarification questions listed.');
    return lines.join('\n');
  }

  brief.clarificationQuestions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.priority} PRIORITY] ${q.question}`);
    if (q.answer?.trim()) {
      lines.push(`   Answer: ${q.answer.trim()}`);
    }
    lines.push(`   Why it matters: ${q.whyItMatters}`);
    if (q.relatedRequirement) {
      lines.push(`   Related to: ${q.relatedRequirement}`);
    }
  });
  return lines.join('\n');
}

export function formatDeliverablesSection(brief) {
  const lines = ['DELIVERABLES CHECKLIST (WHAT NEEDS TO BE CREATED)', ''];
  if (!brief.deliverables?.length) {
    lines.push('No deliverables listed yet.');
    return lines.join('\n');
  }

  const requested = brief.deliverables.filter((d) => d.source === 'requested');
  const suggested = brief.deliverables.filter((d) => d.source !== 'requested');

  if (requested.length) {
    lines.push('Requested by client:');
    requested.forEach((d) => {
      lines.push(`  [${d.completed ? 'x' : ' '}] ${d.name} — ${d.simpleExplanation}`);
    });
    lines.push('');
  }

  if (suggested.length) {
    lines.push('Suggested by BriefReady (needs client approval):');
    suggested.forEach((d) => {
      lines.push(`  [${d.completed ? 'x' : ' '}] ${d.name} — ${d.simpleExplanation}`);
    });
  }

  return lines.join('\n').trim();
}

export function formatAssumptionsSection(brief) {
  const lines = ['ASSUMPTIONS, CONTRADICTIONS & UNRESOLVED DECISIONS', ''];

  if (brief.contradictions?.length) {
    lines.push('Potential Contradictions / Tensions:');
    brief.contradictions.forEach((c, idx) => {
      lines.push(`  ${idx + 1}. ${c.title}: ${c.description}`);
      if (c.recommendation) lines.push(`     Recommendation: ${c.recommendation}`);
    });
    lines.push('');
  }

  if (brief.assumptionsAndDecisions?.length) {
    lines.push('Open Decisions & Assumptions:');
    brief.assumptionsAndDecisions.forEach((a, idx) => {
      lines.push(`  ${idx + 1}. ${a.title}: ${a.explanation}`);
    });
  } else if (!brief.contradictions?.length) {
    lines.push('No open assumptions or contradictions listed.');
  }

  return lines.join('\n').trim();
}

export function formatCompleteBrief(brief, viewMode = 'client') {
  const divider = '------------------------------------------------------------';
  const sections = [
    `PROJECT BRIEF: ${brief.projectTitle}`,
    `Category: ${brief.projectCategory} | Clarity: ${brief.clarityLevel} | View: ${viewMode === 'developer' ? 'Developer View' : 'Client View'}`,
    divider,
    '',
    '1. PROJECT OVERVIEW',
    brief.projectOverview || '',
    '',
    '2. PROJECT OBJECTIVE',
    brief.projectObjective || '',
    '',
    divider,
    formatConfirmedSection(brief, viewMode),
    '',
    divider,
    formatUnclearSection(brief),
    '',
    divider,
    formatMissingSection(brief),
    '',
    divider,
    formatQuestionsSection(brief),
    '',
    divider,
    formatDeliverablesSection(brief),
    '',
    divider,
    formatAssumptionsSection(brief),
  ];

  if (brief.projectMap?.pages?.length) {
    sections.push('', divider, 'VISUAL PROJECT MAP (SITEMAP & USER FLOW)');
    brief.projectMap.pages.forEach((p, idx) => {
      sections.push(
        `${idx + 1}. ${p.name} [${p.status === 'confirmed' ? 'Confirmed' : 'Suggested'}] — ${p.purpose}`
      );
    });
    if (brief.projectMap.userFlow?.length) {
      sections.push('', 'User Journey:');
      brief.projectMap.userFlow.forEach((s, idx) => {
        sections.push(`  ${idx + 1}. ${s.from} -> ${s.to}: ${s.action}`);
      });
    }
  }

  if (viewMode === 'developer' && brief.technicalConsiderations?.length) {
    sections.push('', divider, 'TECHNICAL CONSIDERATIONS (DEVELOPER VIEW)');
    brief.technicalConsiderations.forEach((t, idx) => {
      sections.push(`${idx + 1}. ${t.topic}: ${t.developerNote}`);
    });
  }

  sections.push(
    '',
    divider,
    'ORIGINAL CLIENT REQUEST',
    `"${brief.originalRequest || ''}"`,
    '',
    'Generated & reviewed with BriefReady (Team ZAN).'
  );

  return sections.join('\n');
}
