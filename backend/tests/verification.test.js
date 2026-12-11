import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyEvidenceQuote,
  verifyAndEnrichAnalysis,
} from '../services/verificationService.js';

test('verifyEvidenceQuote matches exact and normalized quotes accurately', () => {
  const original =
    'Build a modern e-commerce website for a clothing brand. It should be mobile-friendly and completed quickly.';

  const exact = verifyEvidenceQuote(original, 'clothing brand');
  assert.equal(exact.verified, true);
  assert.equal(exact.matchType, 'exact');

  const normalized = verifyEvidenceQuote(original, 'mobile friendly');
  assert.equal(normalized.verified, true);
  assert.equal(normalized.matchType, 'normalized');

  const fabricated = verifyEvidenceQuote(original, 'Stripe payment gateway integration');
  assert.equal(fabricated.verified, false);
  assert.equal(fabricated.matchType, 'unverified');
});

test('verifyAndEnrichAnalysis downgrades unverified confirmed items and never shows them as Confirmed', () => {
  const original = 'Build a modern online store for clothes where customers can browse products.';
  const mockAiOutput = {
    projectTitle: 'Clothing Store Website',
    projectCategory: 'E-Commerce Website',
    clarityLevel: 'Partially Clear',
    projectOverview: 'An online clothing store where customers can browse products.',
    projectObjective: 'Let customers browse clothing online.',
    confirmedRequirements: [
      {
        title: 'Online clothing store',
        simpleExplanation: 'A store to showcase clothes online.',
        developerDetail: 'E-commerce storefront for apparel.',
        evidenceQuote: 'online store for clothes',
      },
      {
        title: 'Duplicate online clothing store',
        simpleExplanation: 'A store to showcase clothes online.',
        developerDetail: 'Duplicate item.',
        evidenceQuote: 'online store for clothes',
      },
      {
        title: 'Hallucinated PayPal integration',
        simpleExplanation: 'Accepts PayPal payments.',
        developerDetail: 'PayPal SDK checkout.',
        evidenceQuote: 'PayPal checkout support',
      },
    ],
    unclearRequirements: [
      {
        originalWording: 'modern',
        title: 'What does "modern" mean?',
        whyItIsUnclear: 'Modern can describe different design styles.',
        whatNeedsClarification: 'Preferred visual direction.',
        possibleInterpretations: ['Minimal and clean', 'Bold and colourful'],
        evidenceQuote: 'modern',
      },
    ],
    missingInformation: [
      {
        title: 'Payment methods',
        explanation: 'No payment methods were mentioned.',
        whyItMatters: 'Required to build checkout.',
        exampleAnswers: ['Credit/debit cards', 'UPI / digital wallets'],
        category: 'Payments',
      },
    ],
    clarificationQuestions: [
      {
        question: 'Do you have preferred brand colours?',
        whyItMatters: 'Guides visual design.',
        relatedRequirement: 'Visual style',
        priority: 'LOW',
        exampleAnswers: ['Neutral tones', 'Vibrant palette'],
      },
      {
        question: 'Which payment methods should customers use?',
        whyItMatters: 'Affects checkout architecture.',
        relatedRequirement: 'Payment methods',
        priority: 'HIGH',
        exampleAnswers: ['Cards', 'UPI'],
      },
      {
        question: 'Who will update products?',
        whyItMatters: 'Determines if an admin panel is needed.',
        relatedRequirement: 'Product management',
        priority: 'MEDIUM',
        exampleAnswers: ['Store owner', 'Developer'],
      },
    ],
    deliverables: [
      {
        name: 'Product browsing pages',
        simpleExplanation: 'Pages where customers browse clothes.',
        technicalNotes: 'Catalog UI',
        source: 'requested',
        evidenceQuote: 'customers can browse products',
      },
      {
        name: 'Loyalty rewards program',
        simpleExplanation: 'Points system for repeat shoppers.',
        technicalNotes: 'Points DB',
        source: 'requested',
        evidenceQuote: 'loyalty points system',
      },
    ],
    assumptionsAndDecisions: [],
    contradictions: [],
    technicalConsiderations: [],
  };

  const result = verifyAndEnrichAnalysis(mockAiOutput, original);

  // Only 1 verified confirmed item should remain (1 duplicate removed, 1 hallucinated downgraded)
  assert.equal(result.confirmedRequirements.length, 1);
  assert.equal(result.confirmedRequirements[0].title, 'Online clothing store');
  assert.equal(result.confirmedRequirements[0].verificationStatus, 'verified');

  // Hallucinated item must be downgraded to unclear with flagged_unverified status
  const downgraded = result.unclearRequirements.find((u) => u.downgradedFromConfirmed);
  assert.ok(downgraded, 'Expected hallucinated confirmed item to be downgraded to unclear');
  assert.equal(downgraded.verificationStatus, 'flagged_unverified');
  assert.equal(result.verificationSummary.downgradedCount, 1);
  assert.ok(result.verificationSummary.duplicatesRemoved >= 1);

  // Questions must be strictly sorted HIGH -> MEDIUM -> LOW
  assert.deepEqual(
    result.clarificationQuestions.map((q) => q.priority),
    ['HIGH', 'MEDIUM', 'LOW']
  );

  // Unverified requested deliverable must be downgraded to suggested
  const loyalty = result.deliverables.find((d) => d.name === 'Loyalty rewards program');
  assert.equal(loyalty.source, 'suggested');
});
