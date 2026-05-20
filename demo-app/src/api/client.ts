const TOKEN_KEY = 'taskflow_token';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    };

    const res = await fetch(`/api${path}`, { ...options, headers });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
      const error = new Error(err.message ?? `Request failed with status ${res.status}`) as Error & {
        status: number;
        fields?: { field: string; message: string; }[];
      };
      error.status = res.status;
      error.fields = err.fields;
      throw error;
    }

    return res.json() as Promise<T>;
  }

  get<T>(path: string) { return this.request<T>(path); }
  post<T>(path: string, body?: unknown) { return this.request<T>(path, { method: 'POST', body: JSON.stringify(body) }); }
  put<T>(path: string, body?: unknown) { return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) }); }
  delete<T>(path: string) { return this.request<T>(path, { method: 'DELETE' }); }

  async upload<T>(path: string, file: File): Promise<T> {
    const token = this.getToken();
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`/api${path}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
      throw new Error(err.message ?? 'Upload failed');
    }
    return res.json() as Promise<T>;
  }
}

export const apiClient = new ApiClient();
