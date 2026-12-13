import { supabaseAdmin } from '../config/supabase';
import { v4 as uuidv4 } from 'uuid';

const BUCKET_NAME = 'dish-images';

export async function uploadDishImage(
  fileBuffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<string> {
  // Final server-side guard — should never be reached if multer limits are set,
  // but defends against any middleware misconfiguration.
  const MAX_BYTES = 2 * 1024 * 1024;
  if (fileBuffer.length > MAX_BYTES) {
    throw new Error(
      `Image buffer (${(fileBuffer.length / 1024 / 1024).toFixed(2)} MB) exceeds the 2 MB limit.`
    );
  }
  const extension = originalName.split('.').pop()?.toLowerCase() ?? 'jpg';
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
  const safeExt = allowedExtensions.includes(extension) ? extension : 'jpg';

  const fileName = `${uuidv4()}.${safeExt}`;
  const filePath = `dishes/${fileName}`;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET_NAME)
    .upload(filePath, fileBuffer, {
      contentType: mimeType,
      upsert: false,
      cacheControl: '3600',
    });

  if (error) {
    // Provide a clear error message for common Supabase Storage issues
    if (error.message.includes('Bucket not found')) {
      throw new Error(
        `Storage bucket "${BUCKET_NAME}" not found. ` +
        `Create it in Supabase Dashboard → Storage → New bucket → name: "${BUCKET_NAME}" → Public.`
      );
    }
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data } = supabaseAdmin.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function deleteDishImage(imageUrl: string): Promise<void> {
  try {
    const url = new URL(imageUrl);
    // Extract the file path after the bucket name in the URL
    const marker = `/object/public/${BUCKET_NAME}/`;
    const idx = url.pathname.indexOf(marker);
    if (idx === -1) return;

    const filePath = url.pathname.slice(idx + marker.length);
    if (!filePath) return;

    const { error } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    // Don't throw on delete failure — the dish update should still succeed
    if (error) {
      console.warn(`[Storage] Failed to delete image: ${error.message}`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[Storage] deleteDishImage — could not parse image URL: ${message}`);
    // Non-fatal: a failed delete should never crash the application.
    // The image URL was likely malformed or already removed from storage.
  }
}
