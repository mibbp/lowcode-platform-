import { Router } from 'express';
import { getDictionaries, createDictionary, updateDictionary, deleteDictionary } from '../controllers/dataController';

const router = Router();

router.get('/', getDictionaries as any);
router.post('/', createDictionary as any);
router.put('/:id', updateDictionary as any);
router.delete('/:id', deleteDictionary as any);

export default router;
