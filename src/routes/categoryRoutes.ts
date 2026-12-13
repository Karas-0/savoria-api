import { Router } from 'express';
import { getCategories, createCategory, deleteCategory } from '../controllers/categoryController';
import { requireAuth } from '../middlewares/auth';

const router = Router();

// Public
router.get('/', getCategories);

// Admin only
router.post('/', requireAuth, createCategory);
router.delete('/:id', requireAuth, deleteCategory);

export default router;
