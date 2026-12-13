import { Request, Response } from 'express';
import * as dishService from '../services/dishService';
import * as uploadService from '../services/uploadService';
import multer from 'multer';

// 2 MB — matches frontend compressor hard limit.
// Raw uploads never reach this because the frontend compresses first,
// but this layer defends against direct API calls bypassing the UI.
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type "${file.mimetype}". Allowed: JPEG, PNG, WebP, GIF.`));
    }
  },
});

export async function getDishes(req: Request, res: Response): Promise<void> {
  try {
    const { category, featured, search } = req.query as Record<string, string | undefined>;
    const dishes = await dishService.getAllDishes({
      category,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      available: true,
      search,
    });
    res.json({ success: true, data: dishes });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch dishes' });
  }
}

export async function getAllDishesAdmin(req: Request, res: Response): Promise<void> {
  try {
    const { category, featured, search } = req.query as Record<string, string | undefined>;
    const dishes = await dishService.getAllDishes({
      category,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      search,
    });
    res.json({ success: true, data: dishes });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch dishes' });
  }
}

export async function getDishById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const dish = await dishService.getDishById(id);
    if (!dish) {
      res.status(404).json({ success: false, error: 'Dish not found' });
      return;
    }
    res.json({ success: true, data: dish });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch dish' });
  }
}

export async function getFeaturedDishes(_req: Request, res: Response): Promise<void> {
  try {
    const dishes = await dishService.getFeaturedDishes(6);
    res.json({ success: true, data: dishes });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch featured dishes' });
  }
}

export async function createDish(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      name: string;
      description: string;
      price: string;
      category_id?: string;
      ingredients?: string;
      is_featured?: string;
      is_available?: string;
    };

    if (!body.name?.trim() || !body.description?.trim() || !body.price) {
      res.status(400).json({ success: false, error: 'name, description and price are required' });
      return;
    }

    const price = parseFloat(body.price);
    if (isNaN(price) || price < 0) {
      res.status(400).json({ success: false, error: 'Price must be a non-negative number' });
      return;
    }

    let imageUrl: string | null = null;

    if (req.file) {
      imageUrl = await uploadService.uploadDishImage(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
    }

    const dish = await dishService.createDish({
      name: body.name.trim(),
      description: body.description.trim(),
      price,
      image_url: imageUrl,
      category_id: body.category_id || null,
      ingredients: body.ingredients || null,
      is_featured: body.is_featured === 'true',
      is_available: body.is_available !== 'false',
    });

    res.status(201).json({ success: true, data: dish });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create dish';
    res.status(500).json({ success: false, error: message });
  }
}

export async function updateDish(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };

    const existing = await dishService.getDishById(id);
    if (!existing) {
      res.status(404).json({ success: false, error: 'Dish not found' });
      return;
    }

    const body = req.body as {
      name?: string;
      description?: string;
      price?: string;
      category_id?: string;
      ingredients?: string;
      is_featured?: string;
      is_available?: string;
      remove_image?: string;
    };

    let imageUrl = existing.image_url;

    if (req.file) {
      // Delete old image if exists
      if (existing.image_url) {
        await uploadService.deleteDishImage(existing.image_url).catch(() => { });
      }
      imageUrl = await uploadService.uploadDishImage(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
    } else if (body.remove_image === 'true' && existing.image_url) {
      await uploadService.deleteDishImage(existing.image_url).catch(() => { });
      imageUrl = null;
    }

    const updates: Record<string, unknown> = {};
    if (body.name) updates['name'] = body.name.trim();
    if (body.description) updates['description'] = body.description.trim();
    if (body.price) {
      const price = parseFloat(body.price);
      if (!isNaN(price) && price >= 0) updates['price'] = price;
    }
    if (body.category_id !== undefined) updates['category_id'] = body.category_id || null;
    if (body.ingredients !== undefined) updates['ingredients'] = body.ingredients || null;
    if (body.is_featured !== undefined) updates['is_featured'] = body.is_featured === 'true';
    if (body.is_available !== undefined) updates['is_available'] = body.is_available !== 'false';
    if (imageUrl !== existing.image_url) updates['image_url'] = imageUrl;

    const dish = await dishService.updateDish(id, updates);
    res.json({ success: true, data: dish });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update dish';
    res.status(500).json({ success: false, error: message });
  }
}

export async function deleteDish(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const existing = await dishService.getDishById(id);
    if (!existing) {
      res.status(404).json({ success: false, error: 'Dish not found' });
      return;
    }
    if (existing.image_url) {
      await uploadService.deleteDishImage(existing.image_url).catch(() => { });
    }
    await dishService.deleteDish(id);
    res.status(204).send();
  } catch {
    res.status(500).json({ success: false, error: 'Failed to delete dish' });
  }
}
