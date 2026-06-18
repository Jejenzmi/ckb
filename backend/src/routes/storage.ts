import { Router } from 'express';
import { getAll, getById, create, update, release, remove } from '../controllers/storageController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.put('/:id/release', release);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), remove);

export default router;
