export type Role = 'admin' | 'manager' | 'viewer';
export type ProjectStatus = 'active' | 'inactive' | 'archived';
export type ProjectPriority = 'high' | 'medium' | 'low';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarInitials: string;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark';
}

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
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  projectId: string;
  filename: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface ProjectsResponse {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  message: string;
  fields?: { field: string; message: string }[];
}

export interface DashboardStats {
  total: number;
  active: number;
  inactive: number;
  archived: number;
  highPriority: number;
  avgProgress: number;
  recentProjects: Project[];
}

export interface ProjectFormData {
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  endDate: string;
  budget: string;
  tags: string;
}
