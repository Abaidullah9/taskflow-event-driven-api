import { Router } from 'express';
import commentController from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, commentController.createComment);
router.get('/task/:taskId', protect, commentController.getCommentsByTask);
router.route('/:id')
  .put(protect, commentController.updateComment)
  .delete(protect, commentController.deleteComment);

export default router;
