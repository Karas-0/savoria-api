import { Request, Response, NextFunction } from 'express';
import multer from 'multer';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Multer file-size exceeded
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({
      success: false,
      error: 'Image exceeds the 2 MB size limit. Please use a smaller image.',
    });
    return;
  }

  // Multer other errors (wrong file type, etc.)
  if (err instanceof multer.MulterError) {
    res.status(400).json({ success: false, error: `Upload error: ${err.message}` });
    return;
  }

  // File-type rejection from fileFilter
  if (err.message.includes('Invalid file type') || err.message.includes('image files')) {
    res.status(400).json({ success: false, error: err.message });
    return;
  }

  console.error('[Error]', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, error: 'Route not found' });
}
