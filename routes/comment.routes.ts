import { Router } from 'express';
import Comment from '../models/comment.js';
import Task from '../models/task.js';
import commentController from '../controllers/comment.controller.js';
import commentService from '../services/comment.service.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authorizeResource, authorizeParent } from '../middleware/authorizeMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { Messages } from '../utils/helper/constants/message.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  authorizeParent(Task, 'body', 'taskId', Messages.MSG_TASK_NOT_FOUND),
  asyncHandler(commentController.createComment),
);
router.get(
  '/task/:taskId',
  authorizeParent(Task, 'params', 'taskId', Messages.MSG_TASK_NOT_FOUND),
  asyncHandler(commentController.getAllComments),
);
router.get(
  '/:id',
  authorizeResource(Comment, {
    loader: commentService.findCommentById,
    notFoundMessage: Messages.MSG_COMMENT_NOT_FOUND,
  }),
  asyncHandler(commentController.getCommentById),
);
router.put(
  '/:id',
  authorizeResource(Comment, { notFoundMessage: Messages.MSG_COMMENT_NOT_FOUND }),
  asyncHandler(commentController.updateComment),
);
router.delete(
  '/:id',
  authorizeResource(Comment, { notFoundMessage: Messages.MSG_COMMENT_NOT_FOUND }),
  asyncHandler(commentController.deleteComment),
);

export default router;
