import { z } from 'zod';

/**
 * Incoming request for POST /api/discovery/suggestions
 */
export const discoverySuggestionsRequestSchema = z.object({
  projectType: z.string().trim().min(1, 'Please choose a project type first.').max(120),
  purpose: z.string().trim().max(1000).optional().default(''),
  audience: z.string().trim().max(500).optional().default(''),
  problemToSolve: z.string().trim().max(1000).optional().default(''),
  categoryAnswers: z.record(z.string(), z.string().max(600)).optional().default({}),
});

export const discoverySuggestionItemSchema = z.object({
  name: z.string().trim().min(1),
  simpleDescription: z.string().trim().min(1),
  whyHelpful: z.string().trim().min(1),
  exampleUse: z.string().trim().min(1),
});

export const discoverySuggestionsResponseSchema = z.object({
  suggestions: z.array(discoverySuggestionItemSchema).min(1),
});

export const discoverySuggestionsJsonSchema = {
  type: 'object',
  properties: {
    suggestions: {
      type: 'array',
      description: '5 to 7 relevant, beginner-friendly feature suggestions tailored to this project.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short feature name in plain English.' },
          simpleDescription: {
            type: 'string',
            description: 'One-sentence explanation without technical jargon.',
          },
          whyHelpful: {
            type: 'string',
            description: 'Why a user or business owner might find this feature helpful.',
          },
          exampleUse: {
            type: 'string',
            description: 'Concrete everyday example of how it works.',
          },
        },
        required: ['name', 'simpleDescription', 'whyHelpful', 'exampleUse'],
      },
    },
  },
  required: ['suggestions'],
};

/**
 * Incoming request for POST /api/discovery/generate
 */
export const discoveryGenerateRequestSchema = z.object({
  projectType: z.string().trim().min(1, 'Project type is required.').max(120),
  purpose: z.string().trim().max(1000).optional().default(''),
  audience: z.string().trim().max(500).optional().default(''),
  problemToSolve: z.string().trim().max(1000).optional().default(''),
  categoryAnswers: z.record(z.string(), z.string().max(600)).optional().default({}),
  acceptedFeatures: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        description: z.string().trim().max(400).optional().default(''),
      })
    )
    .optional()
    .default([]),
  customFeatures: z.array(z.string().trim().min(1).max(200)).optional().default([]),
  stylePreferences: z.array(z.string().trim().min(1).max(120)).optional().default([]),
  vagueClarifications: z.record(z.string(), z.string().max(400)).optional().default({}),
  deadline: z.string().trim().max(300).optional().default(''),
  additionalNotes: z.string().trim().max(1500).optional().default(''),
  skippedQuestions: z.array(z.string().trim().max(200)).optional().default([]),
});

export const discoveryGenerateResponseSchema = z.object({
  projectDescription: z.string().trim().min(10),
  summarySections: z.object({
    purpose: z.string().trim(),
    targetUsers: z.string().trim(),
    mainFeatures: z.array(z.string().trim()).default([]),
    designPreferences: z.string().trim(),
    importantDetails: z.string().trim(),
    unansweredQuestions: z.array(z.string().trim()).default([]),
  }),
});

export const discoveryGenerateJsonSchema = {
  type: 'object',
  properties: {
    projectDescription: {
      type: 'string',
      description:
        'A clear, natural-sounding project description written in the client voice using ONLY facts, answers, and explicitly accepted features from the input. Never invent unstated features, budgets, or deadlines.',
    },
    summarySections: {
      type: 'object',
      properties: {
        purpose: { type: 'string' },
        targetUsers: { type: 'string' },
        mainFeatures: { type: 'array', items: { type: 'string' } },
        designPreferences: { type: 'string' },
        importantDetails: { type: 'string' },
        unansweredQuestions: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'purpose',
        'targetUsers',
        'mainFeatures',
        'designPreferences',
        'importantDetails',
        'unansweredQuestions',
      ],
    },
  },
  required: ['projectDescription', 'summarySections'],
};
