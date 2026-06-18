import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/movementController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), remove);

export default router;
