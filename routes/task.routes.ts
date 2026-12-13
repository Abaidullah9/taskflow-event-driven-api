import { Router } from 'express';
import Task from '../models/task.js';
import Project from '../models/project.js';
import taskController from '../controllers/task.controller.js';
import taskService from '../services/task.service.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authorizeResource, authorizeParent } from '../middleware/authorizeMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { Messages } from '../utils/helper/constants/message.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  authorizeParent(Project, 'body', 'projectId', Messages.MSG_PROJECT_NOT_FOUND),
  asyncHandler(taskController.createTask),
);
router.get('/', asyncHandler(taskController.getAllTasks));
router.get(
  '/:id',
  authorizeResource(Task, {
    loader: taskService.findTaskById,
    notFoundMessage: Messages.MSG_TASK_NOT_FOUND,
  }),
  asyncHandler(taskController.getTaskById),
);
router.put(
  '/:id',
  authorizeResource(Task, { notFoundMessage: Messages.MSG_TASK_NOT_FOUND }),
  asyncHandler(taskController.updateTask),
);
router.delete(
  '/:id',
  authorizeResource(Task, { notFoundMessage: Messages.MSG_TASK_NOT_FOUND }),
  asyncHandler(taskController.deleteTask),
);

export default router;
