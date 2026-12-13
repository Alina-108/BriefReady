import { shareTokenSchema } from '../schemas/briefSchemas.js';
import {
  createSharedBrief,
  getSharedBrief,
  updateSharedBrief,
  signOffSharedBrief,
  deleteSharedBrief,
} from '../services/briefStoreService.js';

function parseTokenParam(req) {
  const parsed = shareTokenSchema.safeParse(req.params.token);
  if (!parsed.success) {
    const err = new Error('Invalid share link token.');
    err.statusCode = 400;
    err.userMessage = 'This share link appears invalid. Please check the full URL and try again.';
    throw err;
  }
  return parsed.data;
}

export async function handleCreateSharedBrief(req, res, next) {
  try {
    const saved = await createSharedBrief(req.validatedBody);
    return res.status(201).json({ success: true, data: saved });
  } catch (error) {
    return next(error);
  }
}

export async function handleGetSharedBrief(req, res, next) {
  try {
    const token = parseTokenParam(req);
    const record = await getSharedBrief(token);
    return res.status(200).json({ success: true, data: record });
  } catch (error) {
    return next(error);
  }
}

export async function handleUpdateSharedBrief(req, res, next) {
  try {
    const token = parseTokenParam(req);
    const updated = await updateSharedBrief(token, req.validatedBody);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
}

export async function handleSignOffSharedBrief(req, res, next) {
  try {
    const token = parseTokenParam(req);
    const updated = await signOffSharedBrief(token, req.validatedBody);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
}

export async function handleDeleteSharedBrief(req, res, next) {
  try {
    const token = parseTokenParam(req);
    await deleteSharedBrief(token);
    return res.status(200).json({ success: true, data: { deleted: true } });
  } catch (error) {
    return next(error);
  }
}
