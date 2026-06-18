import { Router } from 'express';
import { getAll, getById, create, update, remove, getStats, getHistory } from '../controllers/containerController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/stats', getStats);
router.get('/', getAll);
router.get('/:id/history', getHistory);
router.get('/:id', getById);
router.post('/', authorize('ADMIN'), create);
router.put('/:id', authorize('ADMIN'), update);
router.delete('/:id', authorize('ADMIN'), remove);

export default router;
