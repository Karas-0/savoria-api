import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../config/supabase';

export interface AuthRequest extends Request {
  userId?: string;
  userEmail?: string;
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Unauthorized — no token provided' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, error: 'Unauthorized — empty token' });
    return;
  }

  const user = await verifyToken(token);

  if (!user) {
    res.status(401).json({ success: false, error: 'Unauthorized — invalid or expired token' });
    return;
  }

  req.userId = user.userId;
  req.userEmail = user.email;
  next();
}
