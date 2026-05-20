export type ProjectStatus = 'active' | 'inactive' | 'archived';
export type ProjectPriority = 'high' | 'medium' | 'low';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  owner: string;
  tags: string[];
  startDate: string;
  endDate: string;
  budget: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  projectId: string;
  filename: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

let projectIdCounter = 100;
export const generateProjectId = () => `prj-${++projectIdCounter}`;

export const initialProjects: Project[] = [
  {
    id: 'prj-1',
    name: 'Website Redesign',
    description: 'Complete overhaul of the corporate website with modern UX patterns.',
    status: 'active',
    priority: 'high',
    owner: 'Alex Admin',
    tags: ['design', 'frontend', 'ux'],
    startDate: '2025-01-15',
    endDate: '2025-06-30',
    budget: 85000,
    progress: 65,
    createdAt: '2025-01-15T09:00:00Z',
    updatedAt: '2025-04-10T14:22:00Z',
  },
  {
    id: 'prj-2',
    name: 'Mobile App MVP',
    description: 'Build the first version of the customer-facing iOS and Android application.',
    status: 'active',
    priority: 'high',
    owner: 'Sarah Manager',
    tags: ['mobile', 'ios', 'android', 'mvp'],
    startDate: '2025-02-01',
    endDate: '2025-08-31',
    budget: 120000,
    progress: 40,
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-04-15T11:30:00Z',
  },
  {
    id: 'prj-3',
    name: 'Data Analytics Platform',
    description: 'Internal BI dashboard for tracking KPIs and business metrics.',
    status: 'active',
    priority: 'medium',
    owner: 'Alex Admin',
    tags: ['analytics', 'data', 'backend'],
    startDate: '2025-03-01',
    endDate: '2025-09-30',
    budget: 60000,
    progress: 20,
    createdAt: '2025-03-01T08:00:00Z',
    updatedAt: '2025-04-12T16:45:00Z',
  },
  {
    id: 'prj-4',
    name: 'Security Audit 2025',
    description: 'Annual penetration testing and compliance review across all systems.',
    status: 'inactive',
    priority: 'high',
    owner: 'Sarah Manager',
    tags: ['security', 'compliance'],
    startDate: '2025-05-01',
    endDate: '2025-05-31',
    budget: 25000,
    progress: 0,
    createdAt: '2025-03-20T12:00:00Z',
    updatedAt: '2025-03-20T12:00:00Z',
  },
  {
    id: 'prj-5',
    name: 'Legacy CRM Migration',
    description: 'Migrate 10 years of CRM data from on-premise to cloud.',
    status: 'archived',
    priority: 'medium',
    owner: 'Alex Admin',
    tags: ['migration', 'crm', 'database'],
    startDate: '2024-06-01',
    endDate: '2024-12-31',
    budget: 75000,
    progress: 100,
    createdAt: '2024-06-01T09:00:00Z',
    updatedAt: '2025-01-02T10:00:00Z',
  },
  {
    id: 'prj-6',
    name: 'Employee Portal',
    description: 'Self-service HR portal for leave requests, payslips, and onboarding.',
    status: 'active',
    priority: 'low',
    owner: 'Sarah Manager',
    tags: ['hr', 'portal', 'internal'],
    startDate: '2025-04-01',
    endDate: '2025-10-31',
    budget: 45000,
    progress: 10,
    createdAt: '2025-04-01T07:30:00Z',
    updatedAt: '2025-04-16T09:15:00Z',
  },
];

// Mutable in-memory store
export let projects: Project[] = [...initialProjects];
export let attachments: Attachment[] = [];

export const resetProjects = () => {
  projects = [...initialProjects];
  attachments = [];
};
