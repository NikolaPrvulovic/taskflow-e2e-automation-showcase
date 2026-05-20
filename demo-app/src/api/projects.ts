import { apiClient } from './client';
import { Project, ProjectsResponse, Attachment, DashboardStats } from '../types';

interface ProjectFilters {
  search?: string;
  status?: string;
  priority?: string;
  page?: number;
  limit?: number;
}

export const projectsApi = {
  list: (filters: ProjectFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    const q = params.toString();
    return apiClient.get<ProjectsResponse>(`/projects${q ? `?${q}` : ''}`);
  },
  get: (id: string) => apiClient.get<Project & { attachments: Attachment[] }>(`/projects/${id}`),
  create: (data: Partial<Project>) => apiClient.post<Project>('/projects', data),
  update: (id: string, data: Partial<Project>) => apiClient.put<Project>(`/projects/${id}`, data),
  delete: (id: string) => apiClient.delete<{ message: string; id: string }>(`/projects/${id}`),
  uploadAttachment: (id: string, file: File) => apiClient.upload<Attachment>(`/projects/${id}/attachments`, file),
  deleteAttachment: (id: string, attId: string) => apiClient.delete<{ message: string }>(`/projects/${id}/attachments/${attId}`),
  stats: () => apiClient.get<DashboardStats>('/stats'),
};
