import { jsPDF } from 'jspdf';
import { computeBriefDiff } from './briefDiff.js';

/**
 * Generates and downloads a clean, branded BriefReady PDF directly in the browser
 * (Improvement 3: Branded PDF Proposal Export — zero server Chromium dependency).
 */
export function exportBriefToPdf({
  brief,
  previousBrief = null,
  signOff = null,
  viewMode = 'client',
}) {
  if (!brief) return;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 46;
  const maxWidth = pageWidth - marginX * 2;
  let y = 48;

  const NAVY = [31, 56, 100];
  const PURPLE = [91, 44, 152];
  const DARK = [24, 24, 27];
  const MUTED = [100, 116, 139];
  const GREEN = [4, 120, 87];

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 48;
    }
  };

  const addSectionHeading = (title) => {
    ensureSpace(38);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...NAVY);
    doc.text(title, marginX, y);
    y += 5;
    doc.setDrawColor(...PURPLE);
    doc.setLineWidth(1.1);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
  };

  const addSubLabel = (label) => {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PURPLE);
    doc.text(label, marginX, y);
    y += 13;
  };

  const addWrappedText = (text, { bold = false, size = 9.5, color = DARK, indent = 0 } = {}) => {
    if (!text) return;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), maxWidth - indent);
    for (const line of lines) {
      ensureSpace(15);
      doc.text(line, marginX + indent, y);
      y += size + 3.5;
    }
  };

  // ==================== HEADER ====================
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...NAVY);
  doc.text('BRIEFREADY', marginX, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `${viewMode === 'developer' ? 'Developer Technical Brief' : 'Client Project Brief'}  |  ${new Date().toLocaleDateString()}`,
    pageWidth - marginX,
    y,
    { align: 'right' }
  );

  y += 15;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...PURPLE);
  const titleLines = doc.splitTextToSize(brief.projectTitle || 'Project Brief', maxWidth);
  for (const line of titleLines) {
    doc.text(line, marginX, y);
    y += 16;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `Category: ${brief.projectCategory || 'General'}   |   Clarity: ${brief.clarityLevel || 'N/A'}`,
    marginX,
    y
  );
  y += 8;
  doc.setDrawColor(...PURPLE);
  doc.setLineWidth(1.4);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 16;

  // ==================== MUTUAL SIGN-OFF SUMMARY (IF SIGNED) ====================
  if (signOff?.client?.signed || signOff?.developer?.signed) {
    const bothSigned = signOff.client?.signed && signOff.developer?.signed;
    ensureSpace(46);
    doc.setFillColor(bothSigned ? 236 : 245, bothSigned ? 253 : 243, bothSigned ? 245 : 255);
    doc.setDrawColor(...(bothSigned ? GREEN : PURPLE));
    doc.setLineWidth(0.8);
    doc.roundedRect(marginX, y - 4, maxWidth, 38, 4, 4, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...(bothSigned ? GREEN : NAVY));
    doc.text(
      bothSigned ? 'STATUS: MUTUALLY APPROVED BY CLIENT & DEVELOPER' : 'APPROVAL STATUS: PARTIALLY SIGNED',
      marginX + 10,
      y + 10
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...DARK);
    const clientLine = signOff.client?.signed
      ? `Client: ${signOff.client.name} (${new Date(signOff.client.signedAt).toLocaleDateString()})`
      : 'Client: Pending';
    const devLine = signOff.developer?.signed
      ? `Developer: ${signOff.developer.name} (${new Date(signOff.developer.signedAt).toLocaleDateString()})`
      : 'Developer: Pending';
    doc.text(`${clientLine}    |    ${devLine}`, marginX + 10, y + 24);
    y += 46;
  }

  // ==================== 1. OVERVIEW & OBJECTIVE ====================
  addSectionHeading('1. Project Overview & Objective');
  addSubLabel('Overview');
  addWrappedText(brief.projectOverview);
  y += 4;
  addSubLabel('Objective');
  addWrappedText(brief.projectObjective);

  // ==================== VERSION DIFF (IF UPDATED) ====================
  const diff = computeBriefDiff(previousBrief, brief);
  if (diff) {
    addSectionHeading('Clarification Progress (Before vs. After Answers)');
    addWrappedText(
      `Clarity: ${diff.clarity.before} -> ${diff.clarity.after}   |   Confirmed: ${diff.counts.confirmed.before} -> ${diff.counts.confirmed.after}   |   Unclear: ${diff.counts.unclear.before} -> ${diff.counts.unclear.after}   |   Missing: ${diff.counts.missing.before} -> ${diff.counts.missing.after}`,
      { bold: true, color: NAVY }
    );
    if (diff.newlyConfirmed.length > 0) {
      addWrappedText(
        `Newly confirmed: ${diff.newlyConfirmed.map((i) => i.title).join(', ')}`,
        { color: GREEN, indent: 8 }
      );
    }
    if (diff.resolvedUnclear.length + diff.resolvedMissing.length > 0) {
      const resolvedNames = [
        ...diff.resolvedUnclear.map((i) => i.originalWording || i.title),
        ...diff.resolvedMissing.map((i) => i.title),
      ];
      addWrappedText(`Resolved items: ${resolvedNames.join(', ')}`, { color: MUTED, indent: 8 });
    }
  }

  // ==================== 2. CONFIRMED REQUIREMENTS ====================
  addSectionHeading(
    viewMode === 'client' ? '2. What We Understood (Confirmed)' : '2. Confirmed Requirements'
  );
  if (!brief.confirmedRequirements?.length) {
    addWrappedText('No confirmed requirements yet — see open questions below.', { color: MUTED });
  } else {
    brief.confirmedRequirements.forEach((item, idx) => {
      addWrappedText(`${idx + 1}. ${item.title}`, { bold: true });
      addWrappedText(
        viewMode === 'developer' && item.developerDetail
          ? item.developerDetail
          : item.simpleExplanation,
        { indent: 12 }
      );
      if (viewMode === 'developer' && item.evidenceQuote) {
        addWrappedText(`Evidence: "${item.evidenceQuote}"`, {
          size: 8.5,
          color: MUTED,
          indent: 12,
        });
      }
      y += 3;
    });
  }

  // ==================== 3. VISUAL PROJECT MAP ====================
  if (brief.projectMap?.pages?.length) {
    addSectionHeading('3. Visual Project Map (Pages & User Flow)');
    brief.projectMap.pages.forEach((page, idx) => {
      const tag = page.status === 'confirmed' ? '[Confirmed]' : '[Suggested]';
      addWrappedText(`${idx + 1}. ${page.name} ${tag}`, { bold: true });
      addWrappedText(page.purpose, { indent: 12 });
      if (page.keyElements?.length) {
        addWrappedText(`Key elements: ${page.keyElements.join(', ')}`, {
          size: 8.5,
          color: MUTED,
          indent: 12,
        });
      }
      y += 2;
    });
    if (brief.projectMap.userFlow?.length) {
      y += 4;
      addSubLabel('Primary User Journey');
      brief.projectMap.userFlow.forEach((step, idx) => {
        addWrappedText(`${idx + 1}. ${step.from} -> ${step.to}: ${step.action}`, { indent: 8 });
      });
    }
  }

  // ==================== 4. CLARIFICATION QUESTIONS ====================
  addSectionHeading('4. Priority Clarification Questions');
  if (!brief.clarificationQuestions?.length) {
    addWrappedText('No remaining clarification questions.', { color: MUTED });
  } else {
    brief.clarificationQuestions.forEach((q, idx) => {
      addWrappedText(`${idx + 1}. [${q.priority}] ${q.question}`, { bold: true });
      if (q.answer?.trim()) {
        addWrappedText(`Answer: ${q.answer.trim()}`, { bold: true, color: GREEN, indent: 12 });
      }
      addWrappedText(`Why it matters: ${q.whyItMatters}`, { size: 8.8, color: MUTED, indent: 12 });
      y += 3;
    });
  }

  // ==================== 5. UNCLEAR & MISSING ====================
  if (brief.unclearRequirements?.length || brief.missingInformation?.length) {
    addSectionHeading('5. Unclear Wording & Missing Decisions');
    (brief.unclearRequirements || []).forEach((u, idx) => {
      addWrappedText(`Unclear ${idx + 1}: ${u.title} ("${u.originalWording}")`, { bold: true });
      addWrappedText(u.whatNeedsClarification, { indent: 12 });
      if (u.answer?.trim()) {
        addWrappedText(`Clarification: ${u.answer.trim()}`, { bold: true, color: GREEN, indent: 12 });
      }
      y += 2;
    });
    (brief.missingInformation || []).forEach((m, idx) => {
      addWrappedText(`Missing ${idx + 1}: ${m.title}`, { bold: true });
      addWrappedText(m.explanation, { indent: 12 });
      if (m.answer?.trim()) {
        addWrappedText(`Decision: ${m.answer.trim()}`, { bold: true, color: GREEN, indent: 12 });
      }
      y += 2;
    });
  }

  // ==================== 6. DELIVERABLES CHECKLIST ====================
  addSectionHeading('6. Deliverables Checklist');
  if (!brief.deliverables?.length) {
    addWrappedText('No deliverables listed yet.', { color: MUTED });
  } else {
    brief.deliverables.forEach((d) => {
      const box = d.completed ? '[x]' : '[ ]';
      const src = d.source === 'requested' ? 'Requested' : 'Suggested';
      addWrappedText(`${box} ${d.name} (${src})`, { bold: true });
      addWrappedText(d.simpleExplanation, { indent: 14 });
      if (viewMode === 'developer' && d.technicalNotes) {
        addWrappedText(`Tech note: ${d.technicalNotes}`, { size: 8.5, color: MUTED, indent: 14 });
      }
      y += 2;
    });
  }

  // ==================== 7. CONTRADICTIONS & TECHNICAL NOTES ====================
  if (
    brief.contradictions?.length ||
    (viewMode === 'developer' && brief.technicalConsiderations?.length)
  ) {
    addSectionHeading(
      viewMode === 'developer' ? '7. Contradictions & Technical Considerations' : '7. Things to Watch Out For'
    );
    (brief.contradictions || []).forEach((c) => {
      addWrappedText(`Tension: ${c.title}`, { bold: true });
      addWrappedText(`${c.description} Next step: ${c.recommendation}`, { indent: 12 });
      y += 2;
    });
    if (viewMode === 'developer') {
      (brief.technicalConsiderations || []).forEach((t) => {
        addWrappedText(`Technical Note — ${t.topic}`, { bold: true });
        addWrappedText(t.developerNote, { indent: 12 });
        y += 2;
      });
    }
  }

  // ==================== PAGE FOOTERS ====================
  const pageCount = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pageCount; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `Generated with BriefReady (Team ZAN)  |  Page ${p} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 24,
      { align: 'center' }
    );
  }

  const safeSlug = String(brief.projectTitle || 'project-brief')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  doc.save(`BriefReady_${safeSlug || 'brief'}.pdf`);
}
