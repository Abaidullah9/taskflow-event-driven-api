import { Router } from 'express';
import Project from '../models/project.js';
import projectController from '../controllers/project.controller.js';
import projectService from '../services/project.service.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authorizeResource } from '../middleware/authorizeMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { Messages } from '../utils/helper/constants/message.js';

const router = Router();

router.use(protect);

router.post('/', asyncHandler(projectController.createProject));
router.get('/', asyncHandler(projectController.getAllProjects));
router.get(
  '/:id',
  authorizeResource(Project, {
    loader: projectService.findProjectById,
    notFoundMessage: Messages.MSG_PROJECT_NOT_FOUND,
  }),
  asyncHandler(projectController.getProjectById),
);
router.put(
  '/:id',
  authorizeResource(Project, { notFoundMessage: Messages.MSG_PROJECT_NOT_FOUND }),
  asyncHandler(projectController.updateProject),
);
router.delete(
  '/:id',
  authorizeResource(Project, { notFoundMessage: Messages.MSG_PROJECT_NOT_FOUND }),
  asyncHandler(projectController.deleteProject),
);

export default router;
