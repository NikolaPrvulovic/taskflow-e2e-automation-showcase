import { Request, Response, NextFunction } from 'express';
import { USERS, User } from '../data/users';

// Simple in-memory session store: token → userId
export const sessions = new Map<string, string>();

export const generateToken = (): string =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export const getUserFromToken = (token: string): User | undefined => {
  const userId = sessions.get(token);
  if (!userId) return undefined;
  return USERS.find(u => u.id === userId);
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      currentUser?: User;
    }
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized', message: 'Missing or invalid Authorization header.' });
    return;
  }

  const token = authHeader.slice(7);
  const user = getUserFromToken(token);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'Session expired or invalid token.' });
    return;
  }

  req.currentUser = user;
  next();
};

export const requireRole = (...roles: string[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.currentUser || !roles.includes(req.currentUser.role)) {
      res.status(403).json({
        error: 'Forbidden',
        message: `This action requires one of the following roles: ${roles.join(', ')}.`,
      });
      return;
    }
    next();
  };
