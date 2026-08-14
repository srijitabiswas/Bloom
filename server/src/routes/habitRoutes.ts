import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  createHabitSchema,
  updateHabitSchema,
  logHabitSchema,
  logsQuerySchema,
} from '../validators/habitValidators.js';
import {
  listHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  logHabit,
  getHabitLogs,
} from '../controllers/habitController.js';

const router = Router();
router.use(requireAuth);

router.get('/', listHabits);
router.post('/', validateBody(createHabitSchema), createHabit);
router.patch('/:id', validateBody(updateHabitSchema), updateHabit);
router.delete('/:id', deleteHabit);
router.post('/:id/log', validateBody(logHabitSchema), logHabit);
router.get('/:id/logs', validateQuery(logsQuerySchema), getHabitLogs);

export default router;
