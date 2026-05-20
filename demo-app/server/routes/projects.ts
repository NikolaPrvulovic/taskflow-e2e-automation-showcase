import { Router, Request, Response } from 'express';
import multer from 'multer';
import {
  projects,
  attachments,
  generateProjectId,
  Project,
  ProjectStatus,
  ProjectPriority,
} from '../data/projects';
import { requireAuth, requireRole } from '../middleware/auth';

// Multer in-memory storage (files are not persisted to disk)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/gif', 'application/pdf', 'text/plain'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type "${file.mimetype}" is not allowed.`));
    }
  },
});

const router = Router();

// ── GET /api/projects ─────────────────────────────────────────────────────────
router.get('/', requireAuth, (req: Request, res: Response): void => {
  const { search = '', status, priority, page = '1', limit = '10' } = req.query as Record<string, string>;

  let results = [...projects];

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  if (status) results = results.filter(p => p.status === status);
  if (priority) results = results.filter(p => p.priority === priority);

  const total = results.length;
  const pageNum = Math.max(1, parseInt(page, 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const paginated = results.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  res.json({ data: paginated, total, page: pageNum, limit: pageSize, totalPages: Math.ceil(total / pageSize) });
});

// ── GET /api/projects/:id ─────────────────────────────────────────────────────
router.get('/:id', requireAuth, (req: Request, res: Response): void => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ error: 'Not Found', message: `Project "${req.params.id}" not found.` });
    return;
  }
  const projectAttachments = attachments.filter(a => a.projectId === project.id);
  res.json({ ...project, attachments: projectAttachments });
});

// ── POST /api/projects ────────────────────────────────────────────────────────
router.post('/', requireAuth, requireRole('admin', 'manager'), (req: Request, res: Response): void => {
  const body = req.body as Partial<Project>;
  const errors = validateProject(body);
  if (errors.length) {
    res.status(422).json({ error: 'Validation Error', fields: errors });
    return;
  }

  const now = new Date().toISOString();
  const project: Project = {
    id: generateProjectId(),
    name: body.name!.trim(),
    description: (body.description ?? '').trim(),
    status: (body.status as ProjectStatus) ?? 'active',
    priority: (body.priority as ProjectPriority) ?? 'medium',
    owner: req.currentUser!.name,
    tags: Array.isArray(body.tags) ? body.tags : [],
    startDate: body.startDate ?? now.slice(0, 10),
    endDate: body.endDate ?? '',
    budget: Number(body.budget) || 0,
    progress: 0,
    createdAt: now,
    updatedAt: now,
  };

  projects.push(project);
  res.status(201).json(project);
});

// ── PUT /api/projects/:id ─────────────────────────────────────────────────────
router.put('/:id', requireAuth, requireRole('admin', 'manager'), (req: Request, res: Response): void => {
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Not Found', message: `Project "${req.params.id}" not found.` });
    return;
  }

  const body = req.body as Partial<Project>;
  const errors = validateProject(body);
  if (errors.length) {
    res.status(422).json({ error: 'Validation Error', fields: errors });
    return;
  }

  const existing = projects[idx];
  const updated: Project = {
    ...existing,
    name: body.name?.trim() ?? existing.name,
    description: body.description?.trim() ?? existing.description,
    status: (body.status as ProjectStatus) ?? existing.status,
    priority: (body.priority as ProjectPriority) ?? existing.priority,
    tags: Array.isArray(body.tags) ? body.tags : existing.tags,
    startDate: body.startDate ?? existing.startDate,
    endDate: body.endDate ?? existing.endDate,
    budget: body.budget !== undefined ? Number(body.budget) : existing.budget,
    progress: body.progress !== undefined ? Number(body.progress) : existing.progress,
    updatedAt: new Date().toISOString(),
  };

  projects[idx] = updated;
  res.json(updated);
});

// ── DELETE /api/projects/:id ──────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireRole('admin'), (req: Request, res: Response): void => {
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Not Found', message: `Project "${req.params.id}" not found.` });
    return;
  }
  const [removed] = projects.splice(idx, 1);
  // Remove associated attachments
  const toRemove = attachments.filter(a => a.projectId === req.params.id).map(a => a.id);
  toRemove.forEach(id => {
    const i = attachments.findIndex(a => a.id === id);
    if (i !== -1) attachments.splice(i, 1);
  });
  res.json({ message: 'Project deleted.', id: removed.id });
});

// ── POST /api/projects/:id/attachments ───────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.post('/:id/attachments', requireAuth, requireRole('admin', 'manager'), upload.single('file') as any, (req: Request, res: Response): void => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ error: 'Not Found', message: `Project "${req.params.id}" not found.` });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: 'Bad Request', message: 'No file uploaded.' });
    return;
  }

  const attachment = {
    id: `att-${Date.now()}`,
    projectId: project.id,
    filename: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype,
    uploadedAt: new Date().toISOString(),
  };
  attachments.push(attachment);
  res.status(201).json(attachment);
});

// ── DELETE /api/projects/:id/attachments/:attId ───────────────────────────────
router.delete('/:id/attachments/:attId', requireAuth, requireRole('admin', 'manager'), (req: Request, res: Response): void => {
  const idx = attachments.findIndex(a => a.id === req.params.attId && a.projectId === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Not Found', message: 'Attachment not found.' });
    return;
  }
  attachments.splice(idx, 1);
  res.json({ message: 'Attachment deleted.' });
});

function validateProject(body: Partial<Project>): { field: string; message: string }[] {
  const errors: { field: string; message: string }[] = [];
  if (!body.name?.trim()) errors.push({ field: 'name', message: 'Name is required.' });
  else if (body.name.trim().length > 100) errors.push({ field: 'name', message: 'Name must not exceed 100 characters.' });
  if (!['active', 'inactive', 'archived', undefined].includes(body.status))
    errors.push({ field: 'status', message: 'Status must be active, inactive, or archived.' });
  if (!['high', 'medium', 'low', undefined].includes(body.priority))
    errors.push({ field: 'priority', message: 'Priority must be high, medium, or low.' });
  return errors;
}

export default router;
