import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { validateBody } from '../middleware/validateRequest.js';
import { handleIngestDocument, handleIngestUrl } from '../controllers/ingestController.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max document size
    files: 1,
  },
});

const ingestUrlSchema = z.object({
  url: z
    .string({ required_error: 'Please enter a website URL to inspect.' })
    .trim()
    .min(4, 'Please enter a valid website URL.')
    .max(500, 'URL is too long.'),
});

function handleUploadMiddleware(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'File is too large. Please upload a PDF, DOCX, or text file under 5 MB.',
      });
    }
    return res.status(400).json({
      success: false,
      error: 'Could not process the uploaded file. Please try again with a PDF, DOCX, or TXT file.',
    });
  });
}

router.post('/document', handleUploadMiddleware, handleIngestDocument);
router.post('/url', validateBody(ingestUrlSchema), handleIngestUrl);

export default router;
