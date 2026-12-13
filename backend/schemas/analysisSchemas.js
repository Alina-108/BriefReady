import { z } from 'zod';

/**
 * Incoming request validation for POST /api/analyse
 */
export const analyseRequestSchema = z.object({
  projectRequest: z
    .string({ required_error: 'Please enter a project description to analyse.' })
    .trim()
    .min(10, 'Please enter at least 10 characters so we have enough context to analyse.')
    .max(8000, 'Please keep your project request under 8,000 characters.'),
  source: z.enum(['manual', 'discovery']).optional().default('manual'),
});

/**
 * Zod schema validating the structured JSON returned by Gemini
 */
export const confirmedRequirementSchema = z.object({
  title: z.string().trim().min(1),
  simpleExplanation: z.string().trim().min(1),
  developerDetail: z.string().trim().min(1),
  evidenceQuote: z.string().trim().min(1),
});

export const unclearRequirementSchema = z.object({
  originalWording: z.string().trim().min(1),
  title: z.string().trim().min(1),
  whyItIsUnclear: z.string().trim().min(1),
  whatNeedsClarification: z.string().trim().min(1),
  possibleInterpretations: z.array(z.string().trim().min(1)).default([]),
  evidenceQuote: z.string().trim().min(1),
});

export const missingInformationSchema = z.object({
  title: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
  whyItMatters: z.string().trim().min(1),
  exampleAnswers: z.array(z.string().trim().min(1)).default([]),
  category: z.string().trim().optional().default('General'),
});

export const clarificationQuestionSchema = z.object({
  question: z.string().trim().min(1),
  whyItMatters: z.string().trim().min(1),
  relatedRequirement: z.string().trim().min(1),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  exampleAnswers: z.array(z.string().trim().min(1)).default([]),
});

export const deliverableSchema = z.object({
  name: z.string().trim().min(1),
  simpleExplanation: z.string().trim().min(1),
  technicalNotes: z.string().trim().optional().default(''),
  source: z.enum(['requested', 'suggested']),
  evidenceQuote: z.string().trim().optional().default(''),
});

export const assumptionOrDecisionSchema = z.object({
  title: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
  impact: z.string().trim().optional().default('Affects project scope or planning.'),
});

export const contradictionSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  involvedPhrases: z.array(z.string().trim().min(1)).default([]),
  recommendation: z.string().trim().min(1),
});

export const technicalConsiderationSchema = z.object({
  topic: z.string().trim().min(1),
  plainExplanation: z.string().trim().min(1),
  developerNote: z.string().trim().min(1),
});

export const projectMapPageSchema = z.object({
  name: z.string().trim().min(1),
  purpose: z.string().trim().min(1),
  keyElements: z.array(z.string().trim().min(1)).default([]),
  status: z.enum(['confirmed', 'suggested']).optional().default('suggested'),
});

export const projectMapFlowStepSchema = z.object({
  from: z.string().trim().min(1),
  to: z.string().trim().min(1),
  action: z.string().trim().min(1),
});

export const projectMapSchema = z
  .object({
    pages: z.array(projectMapPageSchema).default([]),
    userFlow: z.array(projectMapFlowStepSchema).default([]),
  })
  .optional()
  .default({ pages: [], userFlow: [] });

export const geminiAnalysisResponseSchema = z.object({
  projectTitle: z.string().trim().min(1),
  projectCategory: z.string().trim().min(1),
  clarityLevel: z.enum(['Clear', 'Partially Clear', 'Very Vague']),
  projectOverview: z.string().trim().min(1),
  projectObjective: z.string().trim().min(1),
  confirmedRequirements: z.array(confirmedRequirementSchema).default([]),
  unclearRequirements: z.array(unclearRequirementSchema).default([]),
  missingInformation: z.array(missingInformationSchema).default([]),
  clarificationQuestions: z.array(clarificationQuestionSchema).default([]),
  deliverables: z.array(deliverableSchema).default([]),
  assumptionsAndDecisions: z.array(assumptionOrDecisionSchema).default([]),
  contradictions: z.array(contradictionSchema).default([]),
  technicalConsiderations: z.array(technicalConsiderationSchema).default([]),
  projectMap: projectMapSchema,
});

/**
 * JSON Schema passed directly to Gemini Interactions API response_format.schema
 * (Avoids unsupported keywords like minLength/maxLength per SDK docs)
 */
export const geminiAnalysisJsonSchema = {
  type: 'object',
  properties: {
    projectTitle: {
      type: 'string',
      description: 'Short, clear project title reflecting only what the client asked for.',
    },
    projectCategory: {
      type: 'string',
      description:
        'Detected project category (e.g., E-Commerce Website, Portfolio Website, Booking Platform, Internal Dashboard, Student App / General, Informational Website).',
    },
    clarityLevel: {
      type: 'string',
      enum: ['Clear', 'Partially Clear', 'Very Vague'],
      description: 'Overall clarity of the original client request.',
    },
    projectOverview: {
      type: 'string',
      description:
        'Plain-English 2-3 sentence summary grounded strictly in what the client stated, clearly noting if important details are not yet decided.',
    },
    projectObjective: {
      type: 'string',
      description: 'The main goal the client appears to want to achieve in simple English.',
    },
    confirmedRequirements: {
      type: 'array',
      description:
        'Requirements explicitly stated by the client. Every item MUST be supported by an exact verbatim substring from the original request.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short clear requirement name.' },
          simpleExplanation: {
            type: 'string',
            description: 'Plain-English explanation for a non-technical reader.',
          },
          developerDetail: {
            type: 'string',
            description: 'Concise engineering-oriented interpretation without inventing unstated features.',
          },
          evidenceQuote: {
            type: 'string',
            description: 'Exact verbatim phrase copied from the original client request.',
          },
        },
        required: ['title', 'simpleExplanation', 'developerDetail', 'evidenceQuote'],
      },
    },
    unclearRequirements: {
      type: 'array',
      description:
        'Vague, subjective, or ambiguous words/phrases in the request (such as modern, simple, attractive, fast, quickly, professional, suitable time).',
      items: {
        type: 'object',
        properties: {
          originalWording: {
            type: 'string',
            description: 'The exact vague word or phrase from the client request.',
          },
          title: {
            type: 'string',
            description: 'Short question or label describing what needs clarification.',
          },
          whyItIsUnclear: {
            type: 'string',
            description: 'Friendly explanation of why this wording can mean different things.',
          },
          whatNeedsClarification: {
            type: 'string',
            description: 'Concrete decision that needs to be confirmed with the client.',
          },
          possibleInterpretations: {
            type: 'array',
            items: { type: 'string' },
            description: '3 to 4 plain-English example interpretations as suggestions only.',
          },
          evidenceQuote: {
            type: 'string',
            description: 'Exact verbatim phrase copied from the original client request.',
          },
        },
        required: [
          'originalWording',
          'title',
          'whyItIsUnclear',
          'whatNeedsClarification',
          'possibleInterpretations',
          'evidenceQuote',
        ],
      },
    },
    missingInformation: {
      type: 'array',
      description:
        'Important context-aware decisions relevant to this specific project category that the client did NOT mention.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short name of the missing decision.' },
          explanation: {
            type: 'string',
            description: 'Plain-English question or note explaining what is not yet specified.',
          },
          whyItMatters: {
            type: 'string',
            description: 'Simple explanation of why deciding this early prevents delays or rework.',
          },
          exampleAnswers: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 4 simple example answers to help a non-technical client decide.',
          },
          category: {
            type: 'string',
            description: 'Grouping label such as Scope, Payments, Content, Design, Operations, Platform.',
          },
        },
        required: ['title', 'explanation', 'whyItMatters', 'exampleAnswers', 'category'],
      },
    },
    clarificationQuestions: {
      type: 'array',
      description:
        'Actionable questions to ask the client before development starts, prioritized HIGH, MEDIUM, or LOW.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Clear, polite question in simple English.' },
          whyItMatters: {
            type: 'string',
            description: 'Why the answer affects functionality, scope, cost, or design.',
          },
          relatedRequirement: {
            type: 'string',
            description: 'Name of the unclear or missing requirement this question resolves.',
          },
          priority: {
            type: 'string',
            enum: ['HIGH', 'MEDIUM', 'LOW'],
          },
          exampleAnswers: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 3 short example answers the client could pick or adapt.',
          },
        },
        required: ['question', 'whyItMatters', 'relatedRequirement', 'priority', 'exampleAnswers'],
      },
    },
    deliverables: {
      type: 'array',
      description:
        'Relevant things that may need to be created, strictly distinguishing requested vs suggested items.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short deliverable name.' },
          simpleExplanation: {
            type: 'string',
            description: 'Plain-English description of what this deliverable is.',
          },
          technicalNotes: {
            type: 'string',
            description: 'Concise note for developers.',
          },
          source: {
            type: 'string',
            enum: ['requested', 'suggested'],
            description:
              'Use requested ONLY if explicitly requested by the client with verbatim evidence; otherwise use suggested.',
          },
          evidenceQuote: {
            type: 'string',
            description: 'Exact verbatim phrase from original request if source is requested; empty string if suggested.',
          },
        },
        required: ['name', 'simpleExplanation', 'technicalNotes', 'source', 'evidenceQuote'],
      },
    },
    assumptionsAndDecisions: {
      type: 'array',
      description: 'Key open decisions and assumptions that must NOT be taken for granted before building.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
          impact: { type: 'string' },
        },
        required: ['title', 'explanation', 'impact'],
      },
    },
    contradictions: {
      type: 'array',
      description:
        'Any conflicting or competing expectations in the request (e.g., tight timeline vs complex features). Empty array if none.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          involvedPhrases: {
            type: 'array',
            items: { type: 'string' },
          },
          recommendation: { type: 'string' },
        },
        required: ['title', 'description', 'involvedPhrases', 'recommendation'],
      },
    },
    technicalConsiderations: {
      type: 'array',
      description: 'Helpful technical considerations for Developer View with plain explanations.',
      items: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          plainExplanation: { type: 'string' },
          developerNote: { type: 'string' },
        },
        required: ['topic', 'plainExplanation', 'developerNote'],
      },
    },
    projectMap: {
      type: 'object',
      description:
        'Visual sitemap and main user journey derived from the request so non-technical clients can see the pages and flow.',
      properties: {
        pages: {
          type: 'array',
          description: '3 to 6 concise screens/pages. Mark status confirmed ONLY if explicitly implied by client text; otherwise suggested.',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              purpose: { type: 'string' },
              keyElements: { type: 'array', items: { type: 'string' } },
              status: { type: 'string', enum: ['confirmed', 'suggested'] },
            },
            required: ['name', 'purpose', 'keyElements', 'status'],
          },
        },
        userFlow: {
          type: 'array',
          description: '3 to 5 sequential user journey steps connecting the pages.',
          items: {
            type: 'object',
            properties: {
              from: { type: 'string' },
              to: { type: 'string' },
              action: { type: 'string' },
            },
            required: ['from', 'to', 'action'],
          },
        },
      },
      required: ['pages', 'userFlow'],
    },
  },
  required: [
    'projectTitle',
    'projectCategory',
    'clarityLevel',
    'projectOverview',
    'projectObjective',
    'confirmedRequirements',
    'unclearRequirements',
    'missingInformation',
    'clarificationQuestions',
    'deliverables',
    'assumptionsAndDecisions',
    'contradictions',
    'technicalConsiderations',
    'projectMap',
  ],
};
