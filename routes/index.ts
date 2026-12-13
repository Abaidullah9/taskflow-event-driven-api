import { Router } from 'express';
import userRoutes from './user.routes.js';
import projectRoutes from './project.routes.js';
import sectionRoutes from './section.routes.js';
import taskRoutes from './task.routes.js';
import labelRoutes from './label.routes.js';
import commentRoutes from './comment.routes.js';

const router = Router();

router.use('/users', userRoutes);
router.use('/projects', projectRoutes);
router.use('/sections', sectionRoutes);
router.use('/tasks', taskRoutes);
router.use('/labels', labelRoutes);
router.use('/comments', commentRoutes);

export default router;
