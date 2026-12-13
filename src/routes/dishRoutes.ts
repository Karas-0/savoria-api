import { Router } from 'express';
import {
  getDishes,
  getAllDishesAdmin,
  getDishById,
  getFeaturedDishes,
  createDish,
  updateDish,
  deleteDish,
  upload,
} from '../controllers/dishController';
import { requireAuth } from '../middlewares/auth';

const router = Router();

// Public routes
router.get('/', getDishes);
router.get('/featured', getFeaturedDishes);
router.get('/:id', getDishById);

// Admin routes
router.get('/admin/all', requireAuth, getAllDishesAdmin);
router.post('/', requireAuth, upload.single('image'), createDish);
router.put('/:id', requireAuth, upload.single('image'), updateDish);
router.delete('/:id', requireAuth, deleteDish);

export default router;
