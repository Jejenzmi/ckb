import { Router } from 'express';
import { getReport } from '../controllers/reportController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.use(authorize('ADMIN', 'MANAGER'));
router.get('/', getReport);

export default router;
