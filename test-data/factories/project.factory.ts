import { today, daysFromNow } from '../../utils/date-utils';

export type ProjectStatus = 'active' | 'inactive' | 'archived';
export type ProjectPriority = 'high' | 'medium' | 'low';

export interface ProjectPayload {
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  endDate: string;
  budget: number;
  tags: string[];
}

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(++seq).toString(16)}`;

export const createProject = (overrides: Partial<ProjectPayload> = {}): ProjectPayload => ({
  name: `Test Project ${uid()}`,
  description: 'Auto-generated test project. Safe to delete.',
  status: 'active',
  priority: 'medium',
  startDate: today(),
  endDate: daysFromNow(90),
  budget: 10000,
  tags: ['test', 'automation'],
  ...overrides,
});

export const createHighPriorityProject = (overrides: Partial<ProjectPayload> = {}): ProjectPayload =>
  createProject({ priority: 'high', name: `HP Project ${uid()}`, ...overrides });

export const createArchivedProject = (overrides: Partial<ProjectPayload> = {}): ProjectPayload =>
  createProject({ status: 'archived', name: `Archived Project ${uid()}`, ...overrides });

export const createInvalidProject = (): Partial<ProjectPayload> => ({
  name: '',
  description: 'This should fail validation.',
});

export const createProjectWithLongName = (): Partial<ProjectPayload> => ({
  name: 'A'.repeat(101),
  description: 'Name too long.',
});
