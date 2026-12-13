import { Router } from 'express';
import Label from '../models/label.js';
import labelController from '../controllers/label.controller.js';
import labelService from '../services/label.service.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authorizeResource } from '../middleware/authorizeMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { Messages } from '../utils/helper/constants/message.js';

const router = Router();

router.use(protect);

router.post('/', asyncHandler(labelController.createLabel));
router.get('/', asyncHandler(labelController.getAllLabels));
router.get(
  '/:id',
  authorizeResource(Label, {
    loader: labelService.findLabelById,
    notFoundMessage: Messages.MSG_LABEL_NOT_FOUND,
  }),
  asyncHandler(labelController.getLabelById),
);
router.put(
  '/:id',
  authorizeResource(Label, { notFoundMessage: Messages.MSG_LABEL_NOT_FOUND }),
  asyncHandler(labelController.updateLabel),
);
router.delete(
  '/:id',
  authorizeResource(Label, { notFoundMessage: Messages.MSG_LABEL_NOT_FOUND }),
  asyncHandler(labelController.deleteLabel),
);

export default router;
