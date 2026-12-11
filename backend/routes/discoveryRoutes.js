import { Router } from 'express';
import {
  discoverySuggestionsRequestSchema,
  discoveryGenerateRequestSchema,
} from '../schemas/discoverySchemas.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  handleDiscoverySuggestions,
  handleDiscoveryGenerate,
} from '../controllers/discoveryController.js';

const router = Router();

router.post(
  '/suggestions',
  validateBody(discoverySuggestionsRequestSchema),
  handleDiscoverySuggestions
);

router.post(
  '/generate',
  validateBody(discoveryGenerateRequestSchema),
  handleDiscoveryGenerate
);

export default router;
