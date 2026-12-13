import { Router } from 'express';
import Section from '../models/section.js';
import Project from '../models/project.js';
import sectionController from '../controllers/section.controller.js';
import sectionService from '../services/section.service.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authorizeResource, authorizeParent } from '../middleware/authorizeMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { Messages } from '../utils/helper/constants/message.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  authorizeParent(Project, 'body', 'projectId', Messages.MSG_PROJECT_NOT_FOUND),
  asyncHandler(sectionController.createSection),
);
router.get(
  '/project/:projectId',
  authorizeParent(Project, 'params', 'projectId', Messages.MSG_PROJECT_NOT_FOUND),
  asyncHandler(sectionController.getAllSections),
);
router.get(
  '/:id',
  authorizeResource(Section, {
    ownerPath: 'projectId.userId',
    loader: sectionService.findSectionById,
    notFoundMessage: Messages.MSG_SECTION_NOT_FOUND,
  }),
  asyncHandler(sectionController.getSectionById),
);
router.put(
  '/:id',
  authorizeResource(Section, {
    ownerPath: 'projectId.userId',
    notFoundMessage: Messages.MSG_SECTION_NOT_FOUND,
  }),
  asyncHandler(sectionController.updateSection),
);
router.delete(
  '/:id',
  authorizeResource(Section, {
    ownerPath: 'projectId.userId',
    notFoundMessage: Messages.MSG_SECTION_NOT_FOUND,
  }),
  asyncHandler(sectionController.deleteSection),
);

export default router;
