-- ============================================================
-- Supabase Storage — Bucket & Policies for Dish Images
-- Run in Supabase SQL Editor
-- ============================================================

-- Create the bucket (or run this via Supabase Dashboard → Storage → New Bucket)
INSERT INTO storage.buckets (id, name, public)
VALUES ('dish-images', 'dish-images', true)
ON CONFLICT (id) DO NOTHING;

-- Public read access to all dish images
CREATE POLICY "dish_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'dish-images');

-- Authenticated admin can upload
CREATE POLICY "dish_images_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'dish-images');

-- Authenticated admin can update
CREATE POLICY "dish_images_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'dish-images');

-- Authenticated admin can delete
CREATE POLICY "dish_images_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'dish-images');
