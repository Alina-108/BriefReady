import {
  generateDiscoverySuggestions,
  generateProjectDescription,
} from '../services/discoveryService.js';

/**
 * POST /api/discovery/suggestions
 * Returns context-aware, beginner-friendly feature suggestions for the user to accept or reject.
 */
export async function handleDiscoverySuggestions(req, res, next) {
  try {
    const result = await generateDiscoverySuggestions(req.validatedBody);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/discovery/generate
 * Converts Guided Project Discovery answers into an editable project description.
 */
export async function handleDiscoveryGenerate(req, res, next) {
  try {
    const result = await generateProjectDescription(req.validatedBody);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}
