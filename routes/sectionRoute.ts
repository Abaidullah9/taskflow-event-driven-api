import { Router } from 'express';
import sectionController from '../controllers/sectionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, sectionController.createSection);
router.get('/project/:projectId', protect, sectionController.getSectionsByProject);
router.route('/:id')
  .put(protect, sectionController.updateSection)
  .delete(protect, sectionController.deleteSection);

export default router;
