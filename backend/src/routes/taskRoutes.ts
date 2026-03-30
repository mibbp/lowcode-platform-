import { Router } from 'express';
import { getTasks, getTaskLogs, createTask, updateTask, deleteTask } from '../controllers/taskController';

const router = Router();

router.get('/', getTasks as any);
router.get('/:id/logs', getTaskLogs as any);
router.post('/', createTask as any);
router.put('/:id', updateTask as any);
router.delete('/:id', deleteTask as any);

export default router;
