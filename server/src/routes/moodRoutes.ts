import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { upsertMoodSchema, moodQuerySchema } from '../validators/moodValidators.js';
import { listMood, upsertMood } from '../controllers/moodController.js';

const router = Router();
router.use(requireAuth);

router.get('/', validateQuery(moodQuerySchema), listMood);
router.post('/', validateBody(upsertMoodSchema), upsertMood);

export default router;
