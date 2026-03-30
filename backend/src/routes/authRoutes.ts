import { Router } from 'express';
import { login, getMe } from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.post('/login', login as any);

// Protected routes
router.get('/me', authMiddleware as any, getMe as any);

export default router;
