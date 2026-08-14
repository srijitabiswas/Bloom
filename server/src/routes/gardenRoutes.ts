import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getGarden } from '../controllers/gardenController.js';

const router = Router();
router.get('/', requireAuth, getGarden);

export default router;
