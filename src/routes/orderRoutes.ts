import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getOrderStats,
} from '../controllers/orderController';
import { requireAuth } from '../middlewares/auth';

const router = Router();

// Public — customers can submit orders
router.post('/', createOrder);

// Admin only
router.get('/', requireAuth, getOrders);
router.get('/stats', requireAuth, getOrderStats);
router.get('/:id', requireAuth, getOrderById);
router.patch('/:id/status', requireAuth, updateOrderStatus);

export default router;
