import {
  discoverySuggestionsJsonSchema,
  discoverySuggestionsResponseSchema,
  discoveryGenerateJsonSchema,
  discoveryGenerateResponseSchema,
} from '../schemas/discoverySchemas.js';
import { generateStructuredJson } from './geminiService.js';

const SUGGESTIONS_SYSTEM_INSTRUCTION = `You are BriefReady's Guided Project Discovery assistant for non-technical clients.
Suggest 4 to 6 practical, optional feature ideas tailored specifically to the project type and answers.
RULES:
- Use warm, everyday English with no jargon.
- Keep every field to 1 short sentence (under 15 words).`;

const GENERATE_DESCRIPTION_SYSTEM_INSTRUCTION = `You are BriefReady's Guided Project Discovery writer.
Turn the user's answers into a clear, concise, first-person project description ("I want to build...") ready for BriefReady's Requirement Analyser.
STRICT RULES:
1. Include ONLY what the user answered and ONLY features in acceptedFeatures or customFeatures.
2. NEVER invent extra features, budgets, tech stacks, or deadlines.
3. Include clarified meanings of any vague design words (e.g., "modern", "simple").
4. List any skipped/"I'm not sure" questions in unansweredQuestions and note naturally that they are still to be decided.
5. Keep projectDescription concise (1-2 short paragraphs).`;

/**
 * Generate context-aware feature suggestions for Guided Project Discovery.
 */
export async function generateDiscoverySuggestions(payload) {
  const categorySummary = Object.entries(payload.categoryAnswers || {})
    .filter(([, val]) => val && val.trim())
    .map(([key, val]) => `- ${key}: ${val}`)
    .join('\n');

  const input = `Project type: ${payload.projectType}
Main purpose: ${payload.purpose || 'Not specified yet'}
Target users: ${payload.audience || 'Not specified yet'}
Problem to solve: ${payload.problemToSolve || 'Not specified yet'}
Additional answers:
${categorySummary || '- None provided yet'}

Suggest 4 to 6 helpful, concise optional features suited to this project.`;

  const result = await generateStructuredJson({
    systemInstruction: SUGGESTIONS_SYSTEM_INSTRUCTION,
    input,
    jsonSchema: discoverySuggestionsJsonSchema,
    zodSchema: discoverySuggestionsResponseSchema,
    maxOutputTokens: 1200,
  });

  return {
    suggestions: result.suggestions.map((item, idx) => ({
      id: `sug-${idx + 1}`,
      ...item,
    })),
  };
}

/**
 * Turn guided questionnaire answers into an editable structured project description.
 */
export async function generateProjectDescription(payload) {
  const categoryLines = Object.entries(payload.categoryAnswers || {})
    .filter(([, val]) => val && val.trim())
    .map(([key, val]) => `- ${key}: ${val}`)
    .join('\n');

  const acceptedLines = (payload.acceptedFeatures || [])
    .map((f) => `- ${f.name}${f.description ? `: ${f.description}` : ''}`)
    .join('\n');

  const customLines = (payload.customFeatures || []).map((f) => `- ${f}`).join('\n');

  const vagueLines = Object.entries(payload.vagueClarifications || {})
    .filter(([, val]) => val && val.trim())
    .map(([word, meaning]) => `- "${word}" means: ${meaning}`)
    .join('\n');

  const input = `Convert these Guided Discovery answers into a clear, editable project description.
ONLY include facts and features explicitly listed below.

Project Type: ${payload.projectType}
Main Purpose: ${payload.purpose || 'Not specified'}
Target Users: ${payload.audience || 'Not specified'}
Problem to Solve: ${payload.problemToSolve || 'Not specified'}

Category-Specific Answers:
${categoryLines || '- None provided'}

Explicitly Accepted Features:
${acceptedLines || '- None selected'}

Custom Features Added by User:
${customLines || '- None added'}

Design / Style Preferences:
${(payload.stylePreferences || []).join(', ') || 'Not specified'}

Clarified Meanings of Style Words:
${vagueLines || '- None'}

Timeline / Deadline: ${payload.deadline || 'Not decided yet'}
Additional Notes: ${payload.additionalNotes || 'None'}
Questions Marked "I'm not sure" / Skipped: ${(payload.skippedQuestions || []).join(', ') || 'None'}`;

  return generateStructuredJson({
    systemInstruction: GENERATE_DESCRIPTION_SYSTEM_INSTRUCTION,
    input,
    jsonSchema: discoveryGenerateJsonSchema,
    zodSchema: discoveryGenerateResponseSchema,
    maxOutputTokens: 1500,
  });
}
