import { Request, Response } from 'express';
import * as categoryService from '../services/categoryService';

export async function getCategories(_req: Request, res: Response): Promise<void> {
  try {
    const categories = await categoryService.getAllCategories();
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch categories' });
  }
}

export async function createCategory(req: Request, res: Response): Promise<void> {
  try {
    const { name } = req.body as { name: string };
    if (!name?.trim()) {
      res.status(400).json({ success: false, error: 'Category name is required' });
      return;
    }
    const category = await categoryService.createCategory(name.trim());
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to create category' });
  }
}

export async function deleteCategory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    await categoryService.deleteCategoryById(id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete category' });
  }
}
