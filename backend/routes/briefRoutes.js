import { Router } from 'express';
import { validateBody } from '../middleware/validateRequest.js';
import {
  createSharedBriefSchema,
  updateSharedBriefSchema,
  signOffActionSchema,
} from '../schemas/briefSchemas.js';
import {
  handleCreateSharedBrief,
  handleGetSharedBrief,
  handleUpdateSharedBrief,
  handleSignOffSharedBrief,
  handleDeleteSharedBrief,
} from '../controllers/briefController.js';

const router = Router();

router.post('/share', validateBody(createSharedBriefSchema), handleCreateSharedBrief);
router.get('/:token', handleGetSharedBrief);
router.patch('/:token', validateBody(updateSharedBriefSchema), handleUpdateSharedBrief);
router.post('/:token/signoff', validateBody(signOffActionSchema), handleSignOffSharedBrief);
router.delete('/:token', handleDeleteSharedBrief);

export default router;
