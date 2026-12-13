import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAndEnrichAnalysis } from '../services/verificationService.js';
import {
  createSharedBrief,
  getSharedBrief,
  updateSharedBrief,
  signOffSharedBrief,
  deleteSharedBrief,
  computeAlignmentStatus,
} from '../services/briefStoreService.js';
import {
  extractTextFromDocument,
  isPrivateOrReservedIp,
  validatePublicHttpUrl,
  extractSummaryFromHtml,
} from '../services/ingestService.js';

test('verificationService builds fallback Visual Project Map when AI omits projectMap', () => {
  const original = 'Build a portfolio website to showcase my photography work with a contact form.';
  const raw = {
    projectTitle: 'Photography Portfolio',
    projectCategory: 'Portfolio Website',
    clarityLevel: 'Partially Clear',
    projectOverview: 'A portfolio website showcasing photography with a contact form.',
    projectObjective: 'Showcase photography and capture enquiries.',
    confirmedRequirements: [
      {
        title: 'Photography showcase',
        simpleExplanation: 'Displays photography work.',
        developerDetail: 'Responsive image gallery.',
        evidenceQuote: 'showcase my photography work',
      },
    ],
    unclearRequirements: [],
    missingInformation: [],
    clarificationQuestions: [],
    deliverables: [
      {
        name: 'Contact Form Page',
        simpleExplanation: 'Lets visitors send enquiries.',
        technicalNotes: 'Email form endpoint.',
        source: 'requested',
        evidenceQuote: 'contact form',
      },
    ],
    assumptionsAndDecisions: [],
    contradictions: [],
    technicalConsiderations: [],
  };

  const result = verifyAndEnrichAnalysis(raw, original);
  assert.ok(result.projectMap, 'projectMap should exist');
  assert.ok(result.projectMap.pages.length >= 2, 'Fallback sitemap should include pages');
  assert.ok(result.projectMap.userFlow.length >= 1, 'Fallback userFlow should connect pages');
});

test('briefStoreService supports full share link lifecycle and mutual sign-off', async () => {
  const sampleBrief = {
    projectTitle: 'Round 3 Persistence Test Brief',
    projectCategory: 'E-Commerce',
    clarityLevel: 'Clear',
    confirmedRequirements: [],
  };

  const created = await createSharedBrief({
    brief: sampleBrief,
    expiresInDays: 7,
  });

  assert.ok(created.token && created.token.length >= 8);
  assert.equal(created.alignmentStatus, 'in_review');

  const loaded = await getSharedBrief(created.token);
  assert.equal(loaded.brief.projectTitle, 'Round 3 Persistence Test Brief');

  const updated = await updateSharedBrief(created.token, {
    brief: { ...sampleBrief, projectTitle: 'Updated Test Brief' },
  });
  assert.equal(updated.brief.projectTitle, 'Updated Test Brief');

  const afterClient = await signOffSharedBrief(created.token, {
    role: 'client',
    signed: true,
    name: 'Priya Client',
    note: 'Looks great!',
  });
  assert.equal(afterClient.alignmentStatus, 'waiting_developer');
  assert.equal(afterClient.signOff.client.signed, true);

  const afterDev = await signOffSharedBrief(created.token, {
    role: 'developer',
    signed: true,
    name: 'Alex Dev',
    note: 'Ready to build.',
  });
  assert.equal(afterDev.alignmentStatus, 'mutually_approved');
  assert.equal(computeAlignmentStatus(afterDev.signOff), 'mutually_approved');

  await deleteSharedBrief(created.token);
  await assert.rejects(() => getSharedBrief(created.token), { statusCode: 404 });
});

test('ingestService extracts clean text from TXT/MD documents and rejects unsupported types', async () => {
  const txtResult = await extractTextFromDocument({
    originalname: 'client-notes.txt',
    mimetype: 'text/plain',
    buffer: Buffer.from('We need an online salon booking app where customers choose a stylist and time slot.'),
  });

  assert.equal(txtResult.fileType, 'text');
  assert.ok(txtResult.wordCount >= 10);
  assert.ok(txtResult.extractedText.includes('salon booking app'));

  await assert.rejects(
    () =>
      extractTextFromDocument({
        originalname: 'malware.exe',
        mimetype: 'application/octet-stream',
        buffer: Buffer.from('binary'),
      }),
    { statusCode: 400 }
  );
});

test('ingestService blocks private/SSRF URLs and extracts clean HTML benchmark summaries', async () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.5'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);

  await assert.rejects(() => validatePublicHttpUrl('http://localhost:5000/api/health'), {
    statusCode: 400,
  });
  await assert.rejects(() => validatePublicHttpUrl('http://127.0.0.1:8080'), {
    statusCode: 400,
  });
  await assert.rejects(() => validatePublicHttpUrl('http://169.254.169.254/latest/meta-data/'), {
    statusCode: 400,
  });

  const html = `
    <html>
      <head>
        <title>Bloom Bakery — Custom Cakes</title>
        <meta name="description" content="Order custom birthday cakes and pastries online." />
        <style>.hidden { display: none; }</style>
      </head>
      <body>
        <h1>Handcrafted Custom Cakes</h1>
        <h2>Choose Your Flavour</h2>
        <p>Browse 25 seasonal flavours and pick a delivery date.</p>
        <script>console.log('ignore me');</script>
      </body>
    </html>
  `;
  const summary = extractSummaryFromHtml(html, 'https://bloombakery.example');
  assert.equal(summary.title, 'Bloom Bakery — Custom Cakes');
  assert.ok(summary.headings.includes('Handcrafted Custom Cakes'));
  assert.ok(!summary.extractedText.includes('ignore me'));
});
