import { Router } from 'express';
import userController from '../controllers/user.controller.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', asyncHandler(userController.registerUser));
router.post('/login', asyncHandler(userController.loginUser));
router.get('/profile', protect, asyncHandler(userController.getUserProfile));

export default router;
