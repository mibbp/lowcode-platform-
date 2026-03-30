import { Router } from 'express';
import { getDataSources, createDataSource, updateDataSource, deleteDataSource, proxyDataSource } from '../controllers/dataSourceController';

const router = Router();

router.get('/', getDataSources as any);
router.post('/', createDataSource as any);
router.put('/:id', updateDataSource as any);
router.delete('/:id', deleteDataSource as any);
router.get('/proxy/:id', proxyDataSource as any);
router.post('/proxy/:id', proxyDataSource as any); // just in case

export default router;
