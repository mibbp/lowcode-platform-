import { Router } from 'express';
import { getUsers, createUser, getRoles, getDepartments } from '../controllers/permissionController';

const router = Router();

router.get('/users', getUsers as any);
router.post('/users', createUser as any);
router.get('/roles', getRoles as any);
router.get('/departments', getDepartments as any);

export default router;
