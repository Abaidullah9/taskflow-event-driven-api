import { Router } from 'express';
import userRoute from './userROute.js';
import projectRoute from './projectRoute.js';
import sectionRoute from './sectionRoute.js';
import taskRoute from './taskRoute.js';
import labelRoute from './labelRoute.js';
import commentRoute from './commentRoute.js';

const router = Router();

router.use('/users', userRoute);
router.use('/projects', projectRoute);
router.use('/sections', sectionRoute);
router.use('/tasks', taskRoute);
router.use('/labels', labelRoute);
router.use('/comments', commentRoute);

export default router;
