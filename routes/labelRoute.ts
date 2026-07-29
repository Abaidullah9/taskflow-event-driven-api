import { Router } from 'express';
import labelController from '../controllers/labelController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.route('/')
  .post(protect, labelController.createLabel)
  .get(protect, labelController.getLabels);

router.route('/:id')
  .get(protect, labelController.getLabelById)
  .put(protect, labelController.updateLabel)
  .delete(protect, labelController.deleteLabel);

export default router;
