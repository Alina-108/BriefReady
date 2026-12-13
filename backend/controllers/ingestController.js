import { extractTextFromDocument, extractReferenceFromUrl } from '../services/ingestService.js';

export async function handleIngestDocument(req, res, next) {
  try {
    const result = await extractTextFromDocument(req.file);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

export async function handleIngestUrl(req, res, next) {
  try {
    const { url } = req.validatedBody;
    const result = await extractReferenceFromUrl(url);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}
