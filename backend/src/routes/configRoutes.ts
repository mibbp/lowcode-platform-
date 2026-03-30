import { Router } from 'express';
import { getAllConfigs, getConfigById, createConfig, updateConfig } from '../controllers/configController';

const router = Router();

router.get('/', getAllConfigs as any);
router.get('/:id', getConfigById as any);
router.post('/', createConfig as any);
router.put('/:id', updateConfig as any);

export default router;
