import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyseRequestSchema,
  geminiAnalysisResponseSchema,
} from '../schemas/analysisSchemas.js';
import {
  discoverySuggestionsRequestSchema,
  discoveryGenerateRequestSchema,
} from '../schemas/discoverySchemas.js';
import { verifyAndEnrichAnalysis } from '../services/verificationService.js';

test('analyseRequestSchema validates min length, max length, and trimming', () => {
  assert.equal(analyseRequestSchema.safeParse({ projectRequest: '' }).success, false);
  assert.equal(analyseRequestSchema.safeParse({ projectRequest: 'too short' }).success, false);
  assert.equal(
    analyseRequestSchema.safeParse({ projectRequest: 'a'.repeat(8001) }).success,
    false
  );

  const valid = analyseRequestSchema.safeParse({
    projectRequest: '  Build a portfolio website for my graphic design work.  ',
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.projectRequest, 'Build a portfolio website for my graphic design work.');
  assert.equal(valid.data.source, 'manual');
});

test('discovery schemas validate incoming payloads cleanly', () => {
  assert.equal(
    discoverySuggestionsRequestSchema.safeParse({ projectType: '' }).success,
    false
  );
  assert.equal(
    discoverySuggestionsRequestSchema.safeParse({
      projectType: 'Booking / Appointment Platform',
      purpose: 'Let salon clients book appointments online',
    }).success,
    true
  );

  const gen = discoveryGenerateRequestSchema.safeParse({
    projectType: 'Portfolio / Personal Website',
    acceptedFeatures: [{ name: 'Contact form', description: 'Lets clients send enquiries' }],
    stylePreferences: ['Modern'],
    vagueClarifications: { Modern: 'Minimal and clean with lots of white space' },
  });
  assert.equal(gen.success, true);
});

test('Test Case 1 (E-Commerce) pipeline checks evidence, detects speed vs scope tension, and ranks questions', () => {
  const original =
    'Build a modern e-commerce website for a clothing brand. Customers should be able to browse products and purchase them. It should be mobile-friendly and completed quickly.';

  const aiSample = geminiAnalysisResponseSchema.parse({
    projectTitle: 'Clothing Brand E-Commerce Website',
    projectCategory: 'E-Commerce Website',
    clarityLevel: 'Partially Clear',
    projectOverview:
      'An online clothing store where customers can browse and buy products on mobile and desktop.',
    projectObjective: 'Enable customers to browse and purchase clothing online.',
    confirmedRequirements: [
      {
        title: 'E-commerce website for a clothing brand',
        simpleExplanation: 'An online store tailored to selling clothes.',
        developerDetail: 'Apparel storefront web app.',
        evidenceQuote: 'e-commerce website for a clothing brand',
      },
      {
        title: 'Product browsing',
        simpleExplanation: 'Customers can browse clothing products.',
        developerDetail: 'Product listing and detail views.',
        evidenceQuote: 'browse products',
      },
      {
        title: 'Product purchasing',
        simpleExplanation: 'Customers can purchase items online.',
        developerDetail: 'Cart and checkout workflow.',
        evidenceQuote: 'purchase them',
      },
      {
        title: 'Mobile-friendly experience',
        simpleExplanation: 'Works comfortably on mobile phones.',
        developerDetail: 'Responsive breakpoints for mobile viewports.',
        evidenceQuote: 'mobile-friendly',
      },
    ],
    unclearRequirements: [
      {
        originalWording: 'modern',
        title: 'What does "modern" mean?',
        whyItIsUnclear: 'Modern can describe many different visual styles.',
        whatNeedsClarification: 'Preferred visual direction and reference sites.',
        possibleInterpretations: ['Minimal and clean', 'Bold and editorial', 'Vibrant and colourful'],
        evidenceQuote: 'modern',
      },
      {
        originalWording: 'completed quickly',
        title: 'What is the actual deadline?',
        whyItIsUnclear: 'Quickly could mean one week or two months.',
        whatNeedsClarification: 'Exact target launch date.',
        possibleInterpretations: ['2–3 weeks', '1 month', '2 months'],
        evidenceQuote: 'completed quickly',
      },
    ],
    missingInformation: [
      {
        title: 'Payment methods',
        explanation: 'No payment methods were specified.',
        whyItMatters: 'Determines checkout integration.',
        exampleAnswers: ['Cards & UPI', 'Stripe / PayPal', 'Cash on delivery'],
        category: 'Payments',
      },
      {
        title: 'Delivery and shipping',
        explanation: 'Shipping regions and costs are not mentioned.',
        whyItMatters: 'Affects checkout address and fee rules.',
        exampleAnswers: ['Local courier', 'Nationwide shipping'],
        category: 'Operations',
      },
    ],
    clarificationQuestions: [
      {
        question: 'Do you have preferred brand colours?',
        whyItMatters: 'Guides visual styling.',
        relatedRequirement: 'modern',
        priority: 'LOW',
        exampleAnswers: ['Neutral minimalist', 'Warm earth tones'],
      },
      {
        question: 'Which payment methods should customers be able to use?',
        whyItMatters: 'Affects payment gateway integration and checkout scope.',
        relatedRequirement: 'Payment methods',
        priority: 'HIGH',
        exampleAnswers: ['Credit/debit cards', 'UPI / wallets'],
      },
      {
        question: 'Who will add and update clothing products?',
        whyItMatters: 'Determines whether an admin dashboard is required.',
        relatedRequirement: 'Product management',
        priority: 'MEDIUM',
        exampleAnswers: ['Store owner via admin panel', 'Developer updates'],
      },
    ],
    deliverables: [
      {
        name: 'Mobile-friendly storefront',
        simpleExplanation: 'Responsive pages for browsing and buying clothes.',
        technicalNotes: 'Responsive React UI',
        source: 'requested',
        evidenceQuote: 'mobile-friendly',
      },
      {
        name: 'Admin product dashboard',
        simpleExplanation: 'Private screen to add/edit clothing items.',
        technicalNotes: 'CRUD admin panel',
        source: 'suggested',
        evidenceQuote: '',
      },
    ],
    assumptionsAndDecisions: [
      {
        title: 'Payment gateway not yet chosen',
        explanation: 'Cannot finalise checkout until payment methods are confirmed.',
        impact: 'High impact on scope and timeline.',
      },
    ],
    contradictions: [],
    technicalConsiderations: [
      {
        topic: 'Responsive Design',
        plainExplanation: 'Website adapts cleanly to phone and desktop screens.',
        developerNote: 'Mobile-first responsive layout with tested checkout flow.',
      },
    ],
  });

  const verified = verifyAndEnrichAnalysis(aiSample, original);

  assert.equal(verified.confirmedRequirements.length, 4);
  assert.ok(verified.confirmedRequirements.every((c) => c.verificationStatus === 'verified'));
  assert.equal(verified.unclearRequirements.length, 2);
  assert.ok(verified.contradictions.length >= 1, 'Expected speed vs scope tension detected');
  assert.deepEqual(
    verified.clarificationQuestions.map((q) => q.priority),
    ['HIGH', 'MEDIUM', 'LOW']
  );
  assert.equal(verified.deliverables[0].source, 'requested');
  assert.equal(verified.deliverables[1].source, 'suggested');
});

test('Test Case 4 (Very Vague Request) keeps confirmed minimal and never invents features', () => {
  const original = 'I want a simple and attractive app for students.';
  const aiSample = geminiAnalysisResponseSchema.parse({
    projectTitle: 'Student Application (Scope To Be Defined)',
    projectCategory: 'General / Undefined Student App',
    clarityLevel: 'Very Vague',
    projectOverview:
      'The client wants an app for students that feels simple and attractive, but the core purpose and features are not yet defined.',
    projectObjective: 'Create an app aimed at students (specific purpose pending clarification).',
    confirmedRequirements: [
      {
        title: 'Target audience is students',
        simpleExplanation: 'The app is intended for students.',
        developerDetail: 'Student user persona (education level unspecified).',
        evidenceQuote: 'app for students',
      },
    ],
    unclearRequirements: [
      {
        originalWording: 'simple and attractive',
        title: 'What do "simple" and "attractive" mean?',
        whyItIsUnclear: 'These words describe subjective visual and usability preferences.',
        whatNeedsClarification: 'Preferred design style and level of feature simplicity.',
        possibleInterpretations: ['Minimal layout', 'Colourful student-friendly look'],
        evidenceQuote: 'simple and attractive',
      },
    ],
    missingInformation: [
      {
        title: 'Intended purpose and main functionality',
        explanation: 'The request does not state what students will actually do inside the app.',
        whyItMatters: 'Core features define the entire project scope.',
        exampleAnswers: ['Homework & exam tracker', 'Study notes sharing', 'Campus events calendar'],
        category: 'Scope',
      },
      {
        title: 'Platform (Web, Android, or iOS)',
        explanation: 'No platform was specified.',
        whyItMatters: 'Affects technology stack, cost, and delivery time.',
        exampleAnswers: ['Mobile-friendly web app', 'Android & iOS app'],
        category: 'Platform',
      },
    ],
    clarificationQuestions: [
      {
        question: 'What main problem should this app help students solve?',
        whyItMatters: 'Determines the core features and purpose of the app.',
        relatedRequirement: 'Intended purpose',
        priority: 'HIGH',
        exampleAnswers: ['Organising assignments', 'Finding study resources'],
      },
    ],
    deliverables: [
      {
        name: 'Discovery & feature scope workshop',
        simpleExplanation: 'Short session to agree on what the app will actually do.',
        technicalNotes: 'Define MVP requirements before architecture.',
        source: 'suggested',
        evidenceQuote: '',
      },
    ],
    assumptionsAndDecisions: [],
    contradictions: [],
    technicalConsiderations: [],
  });

  const verified = verifyAndEnrichAnalysis(aiSample, original);
  assert.equal(verified.clarityLevel, 'Very Vague');
  assert.equal(verified.confirmedRequirements.length, 1);
  assert.equal(verified.confirmedRequirements[0].verificationStatus, 'verified');
  assert.ok(verified.missingInformation.length >= 2);
});
