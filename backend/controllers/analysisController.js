import { analyseProjectRequest } from '../services/analyserService.js';

/**
 * POST /api/analyse
 * Analyses a raw or discovery-generated project request and returns an
 * evidence-verified, structured brief ready for Brief Studio.
 */
export async function handleAnalyseProject(req, res, next) {
  try {
    const { projectRequest, source } = req.validatedBody;
    const analysis = await analyseProjectRequest(projectRequest, source);

    return res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    return next(error);
  }
}
