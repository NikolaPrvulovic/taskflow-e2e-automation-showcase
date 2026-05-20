import { APIRequestContext } from '@playwright/test';
import { ENV } from '../utils/env';

export class ApiClient {
  private token: string | null = null;

  constructor(private readonly request: APIRequestContext) {}

  setToken(token: string): void {
    this.token = token;
  }

  clearToken(): void {
    this.token = null;
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...extra,
    };
  }

  async get<T>(path: string): Promise<T> {
    const res = await this.request.get(`${ENV.apiUrl}/api${path}`, { headers: this.headers() });
    if (!res.ok()) throw new Error(`GET ${path} failed: ${res.status()} ${await res.text()}`);
    return res.json() as Promise<T>;
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await this.request.post(`${ENV.apiUrl}/api${path}`, {
      headers: this.headers(),
      data: body,
    });
    if (!res.ok()) {
      const text = await res.text();
      const err = new Error(`POST ${path} failed: ${res.status()} ${text}`) as Error & { status: number; body: string };
      err.status = res.status();
      err.body = text;
      throw err;
    }
    return res.json() as Promise<T>;
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    const res = await this.request.put(`${ENV.apiUrl}/api${path}`, {
      headers: this.headers(),
      data: body,
    });
    if (!res.ok()) throw new Error(`PUT ${path} failed: ${res.status()} ${await res.text()}`);
    return res.json() as Promise<T>;
  }

  async delete<T>(path: string): Promise<T> {
    const res = await this.request.delete(`${ENV.apiUrl}/api${path}`, { headers: this.headers() });
    if (!res.ok()) throw new Error(`DELETE ${path} failed: ${res.status()} ${await res.text()}`);
    return res.json() as Promise<T>;
  }

  /** Raw request — returns full APIResponse for status/body assertions in tests. */
  async raw(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) {
    const url = `${ENV.apiUrl}/api${path}`;
    const opts = { headers: this.headers(), ...(body ? { data: body } : {}) };
    switch (method) {
      case 'GET': return this.request.get(url, opts);
      case 'POST': return this.request.post(url, opts);
      case 'PUT': return this.request.put(url, opts);
      case 'DELETE': return this.request.delete(url, opts);
    }
  }
}
