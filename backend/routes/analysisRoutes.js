import { Router } from 'express';
import { analyseRequestSchema } from '../schemas/analysisSchemas.js';
import { validateBody } from '../middleware/validateRequest.js';
import { handleAnalyseProject } from '../controllers/analysisController.js';

const router = Router();

router.post('/', validateBody(analyseRequestSchema), handleAnalyseProject);

export default router;
