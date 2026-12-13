import { z } from 'zod';

export const shareTokenSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{8,64}$/, 'Invalid share link token.');

export const signOffEntrySchema = z.object({
  signed: z.boolean().default(false),
  name: z.string().trim().max(120).optional().default(''),
  note: z.string().trim().max(500).optional().default(''),
  signedAt: z.string().nullable().optional().default(null),
});

export const signOffStateSchema = z.object({
  client: signOffEntrySchema.optional().default({
    signed: false,
    name: '',
    note: '',
    signedAt: null,
  }),
  developer: signOffEntrySchema.optional().default({
    signed: false,
    name: '',
    note: '',
    signedAt: null,
  }),
});

export const createSharedBriefSchema = z.object({
  brief: z
    .record(z.string(), z.any())
    .refine((obj) => typeof obj?.projectTitle === 'string' && obj.projectTitle.trim().length > 0, {
      message: 'A valid project brief with a title is required to create a share link.',
    }),
  previousBrief: z.record(z.string(), z.any()).nullable().optional().default(null),
  signOff: signOffStateSchema.optional(),
  expiresInDays: z.number().int().min(1).max(30).optional().default(14),
});

export const updateSharedBriefSchema = z.object({
  brief: z
    .record(z.string(), z.any())
    .refine((obj) => typeof obj?.projectTitle === 'string' && obj.projectTitle.trim().length > 0, {
      message: 'A valid project brief with a title is required.',
    })
    .optional(),
  previousBrief: z.record(z.string(), z.any()).nullable().optional(),
  signOff: signOffStateSchema.optional(),
});

export const signOffActionSchema = z.object({
  role: z.enum(['client', 'developer']),
  signed: z.boolean(),
  name: z.string().trim().min(1, 'Please enter your name before signing off.').max(120),
  note: z.string().trim().max(500).optional().default(''),
});
