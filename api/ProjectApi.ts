import { ApiClient } from './ApiClient';

export interface ApiProject {
  id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
  owner: string;
  tags: string[];
  startDate: string;
  endDate: string;
  budget: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiProjectsResponse {
  data: ApiProject[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  tags?: string[];
}

export class ProjectApi {
  constructor(private readonly client: ApiClient) {}

  list(params: Record<string, string> = {}): Promise<ApiProjectsResponse> {
    const q = new URLSearchParams(params).toString();
    return this.client.get(`/projects${q ? `?${q}` : ''}`);
  }

  get(id: string): Promise<ApiProject> {
    return this.client.get(`/projects/${id}`);
  }

  create(payload: CreateProjectPayload): Promise<ApiProject> {
    return this.client.post('/projects', payload);
  }

  update(id: string, payload: Partial<CreateProjectPayload>): Promise<ApiProject> {
    return this.client.put(`/projects/${id}`, payload);
  }

  delete(id: string): Promise<{ message: string; id: string }> {
    return this.client.delete(`/projects/${id}`);
  }

  reset(): Promise<{ message: string }> {
    return this.client.post('/test/reset');
  }

  rawCreate(payload: unknown) {
    return this.client.raw('POST', '/projects', payload);
  }

  rawDelete(id: string) {
    return this.client.raw('DELETE', `/projects/${id}`);
  }
}
