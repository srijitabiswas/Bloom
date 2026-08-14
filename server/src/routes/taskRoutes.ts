import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema, listTasksQuerySchema } from '../validators/taskValidators.js';
import {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  completeTask,
} from '../controllers/taskController.js';

const router = Router();
router.use(requireAuth);

router.get('/', validateQuery(listTasksQuerySchema), listTasks);
router.post('/', validateBody(createTaskSchema), createTask);
router.get('/:id', getTask);
router.patch('/:id', validateBody(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/complete', completeTask);

export default router;
