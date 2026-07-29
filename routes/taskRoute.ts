import { Router } from 'express';
import taskController from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.route('/')
  .post(protect, taskController.createTask)
  .get(protect, taskController.getTasks);

router.route('/:id')
  .get(protect, taskController.getTaskById)
  .put(protect, taskController.updateTask)
  .delete(protect, taskController.deleteTask);

export default router;
