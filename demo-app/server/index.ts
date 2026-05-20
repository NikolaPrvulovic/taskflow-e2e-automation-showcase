import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';

const app = express();
const PORT = parseInt(process.env.API_PORT ?? '3001', 10);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);

// Health check (used by Playwright webServer to know the server is ready)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Simulate a 500 server error (used in negative tests)
app.post('/api/simulate/error', (_req, res) => {
  res.status(500).json({ error: 'Internal Server Error', message: 'Simulated server error for testing.' });
});

// Stats for the dashboard
app.get('/api/stats', (_req, res) => {
  // Import lazily to always return fresh data
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { projects } = require('./data/projects');
  const data = projects as { status: string; priority: string; progress: number; createdAt: string }[];
  res.json({
    total: data.length,
    active: data.filter(p => p.status === 'active').length,
    inactive: data.filter(p => p.status === 'inactive').length,
    archived: data.filter(p => p.status === 'archived').length,
    highPriority: data.filter(p => p.priority === 'high').length,
    avgProgress: Math.round(data.reduce((sum, p) => sum + p.progress, 0) / (data.length || 1)),
    recentProjects: data
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  });
});

// Reset in-memory data (useful for test isolation)
app.post('/api/test/reset', (_req, res) => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { resetProjects } = require('./data/projects');
  resetProjects();
  res.json({ message: 'Data reset to initial state.' });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'The requested endpoint does not exist.' });
});

app.listen(PORT, () => {
  console.log(`\n  TaskFlow API server running at http://localhost:${PORT}\n`);
});
