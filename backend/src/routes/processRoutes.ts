import { Router } from 'express';
import { getProcesses, createProcess, updateProcess } from '../controllers/processController';

const router = Router();

router.get('/', getProcesses as any);
router.post('/', createProcess as any);
router.put('/:id', updateProcess as any);

export default router;
