import { Router } from 'express';
import authRoutes from './auth';
import containerRoutes from './containers';
import locationRoutes from './locations';
import movementRoutes from './movements';
import storageRoutes from './storage';
import routeRoutes from './routes';
import tariffRoutes from './tariffs';
import vendorRoutes from './vendors';
import shippingLineRoutes from './shippingLines';
import demurrageRoutes from './demurrages';
import dashboardRoutes from './dashboard';
import userRoutes from './users';
import reportRoutes from './reports';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/containers', containerRoutes);
router.use('/locations', locationRoutes);
router.use('/movements', movementRoutes);
router.use('/storage', storageRoutes);
router.use('/routes', routeRoutes);
router.use('/tariffs', tariffRoutes);
router.use('/vendors', vendorRoutes);
router.use('/shipping-lines', shippingLineRoutes);
router.use('/demurrages', demurrageRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);

export default router;
