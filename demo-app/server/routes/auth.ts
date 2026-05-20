import { Router, Request, Response } from 'express';
import { USERS } from '../data/users';
import { sessions, generateToken, requireAuth } from '../middleware/auth';

const router = Router();

router.post('/login', (req: Request, res: Response): void => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: 'Bad Request', message: 'email and password are required.' });
    return;
  }

  // Simulate a slight network delay to allow loading state tests
  setTimeout(() => {
    const user = USERS.find(u => u.email === email && u.password === password);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password.' });
      return;
    }

    const token = generateToken();
    sessions.set(token, user.id);

    const { password: _pw, ...safeUser } = user;
    res.json({ token, user: safeUser });
  }, 300);
});

router.post('/logout', requireAuth, (req: Request, res: Response): void => {
  const token = req.headers.authorization!.slice(7);
  sessions.delete(token);
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, (req: Request, res: Response): void => {
  const { password: _pw, ...safeUser } = req.currentUser!;
  res.json(safeUser);
});

export default router;
