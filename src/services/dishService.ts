import { supabaseAdmin } from '../config/supabase';
import type { Dish } from '../types';

interface DishFilters {
  category?: string;
  featured?: boolean;
  available?: boolean;
  search?: string;
}

interface CreateDishInput {
  name: string;
  description: string;
  price: number;
  image_url?: string | null;
  category_id?: string | null;
  ingredients?: string | null;
  is_featured?: boolean;
  is_available?: boolean;
}

type UpdateDishInput = Partial<CreateDishInput>;

function buildSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function getAllDishes(filters: DishFilters = {}): Promise<Dish[]> {
  let query = supabaseAdmin
    .from('dishes')
    .select('*, category:categories(id, name, slug, created_at)')
    .order('created_at', { ascending: false });

  if (filters.available !== undefined) {
    query = query.eq('is_available', filters.available);
  }
  if (filters.featured !== undefined) {
    query = query.eq('is_featured', filters.featured);
  }
  if (filters.category) {
    query = query.eq('category_id', filters.category);
  }
  if (filters.search) {
    query = query.ilike('name', `%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Dish[];
}

export async function getDishById(id: string): Promise<Dish | null> {
  const { data, error } = await supabaseAdmin
    .from('dishes')
    .select('*, category:categories(id, name, slug, created_at)')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(error.message);
  }
  return data as Dish;
}

export async function getFeaturedDishes(limit = 6): Promise<Dish[]> {
  const { data, error } = await supabaseAdmin
    .from('dishes')
    .select('*, category:categories(id, name, slug, created_at)')
    .eq('is_featured', true)
    .eq('is_available', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data as Dish[];
}

export async function createDish(input: CreateDishInput): Promise<Dish> {
  const slug = buildSlug(input.name);

  const { data, error } = await supabaseAdmin
    .from('dishes')
    .insert({
      ...input,
      slug,
      is_featured: input.is_featured ?? false,
      is_available: input.is_available ?? true,
    })
    .select('*, category:categories(id, name, slug, created_at)')
    .single();

  if (error) throw new Error(error.message);
  return data as Dish;
}

export async function updateDish(id: string, input: UpdateDishInput): Promise<Dish> {
  const updates: Record<string, unknown> = { ...input, updated_at: new Date().toISOString() };

  if (input.name) {
    updates['slug'] = buildSlug(input.name);
  }

  const { data, error } = await supabaseAdmin
    .from('dishes')
    .update(updates)
    .eq('id', id)
    .select('*, category:categories(id, name, slug, created_at)')
    .single();

  if (error) throw new Error(error.message);
  return data as Dish;
}

export async function deleteDish(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('dishes')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}
