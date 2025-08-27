import express from 'express';
import healthRoutes from './health.routes.js';
import logRoutes from './log.routes.js';
import globalRoutes from './global.routes.js';
import roleRoutes from './role.routes.js';
import clinicRoutes from './clinic.routes.js';
import userRoutes from './user.routes.js';

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/log', logRoutes);
router.use('/global', globalRoutes);
router.use('/role', roleRoutes);
router.use('/clinic', clinicRoutes);
router.use('/user', userRoutes);

export default router;