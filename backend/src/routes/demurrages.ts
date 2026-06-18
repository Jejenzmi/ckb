import { Router } from 'express';
import { getAll, getById, create, update, settle, remove } from '../controllers/demurrageController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', authorize('ADMIN', 'MANAGER'), create);
router.put('/:id', authorize('ADMIN', 'MANAGER'), update);
router.put('/:id/settle', authorize('ADMIN', 'MANAGER'), settle);
router.delete('/:id', authorize('ADMIN'), remove);

export default router;
