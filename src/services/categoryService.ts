import { supabaseAdmin } from '../config/supabase';
import type { Category } from '../types';

export async function getAllCategories(): Promise<Category[]> {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .order('name');

  if (error) throw new Error(error.message);
  return data as Category[];
}

export async function createCategory(name: string): Promise<Category> {
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  const { data, error } = await supabaseAdmin
    .from('categories')
    .insert({ name, slug })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Category;
}

export async function deleteCategoryById(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('categories')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}
