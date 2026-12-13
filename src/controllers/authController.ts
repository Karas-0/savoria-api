import { Request, Response } from 'express';
import { supabase, verifyToken } from '../config/supabase';

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email?.trim() || !password) {
      res.status(400).json({ success: false, error: 'Email and password are required' });
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    res.json({
      success: true,
      data: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        user: {
          id: data.user.id,
          email: data.user.email,
        },
      },
    });
  } catch {
    res.status(500).json({ success: false, error: 'Login failed' });
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  // With @supabase/server JWT-based auth, logout is client-side token discard.
  // If you want server-side session revocation, call supabase.auth.admin.signOut.
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const user = await verifyToken(token);
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    res.json({ success: true, data: { id: user.userId, email: user.email } });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to get user' });
  }
}
