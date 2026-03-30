import { Router } from 'express';
// import systemRoutes from './systemRoutes';
// import dataManagementRoutes from './dataManagementRoutes';
import permissionRoutes from './permissionRoutes';
import configRoutes from './configRoutes';
import dataRoutes from './dataRoutes';
import dataSourceRoutes from './dataSourceRoutes';
import processRoutes from './processRoutes';
import taskRoutes from './taskRoutes';

import authRoutes from './authRoutes';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Public Auth routes
router.use('/auth', authRoutes);

// Apply auth middleware to protect all subsequent routes
router.use(authMiddleware as any);

router.use('/data', dataRoutes);
router.use('/datasource', dataSourceRoutes);
router.use('/permission', permissionRoutes);
router.use('/config', configRoutes);
router.use('/process', processRoutes);
router.use('/task', taskRoutes);

export default router;
