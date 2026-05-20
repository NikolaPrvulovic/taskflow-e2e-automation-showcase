import { ApiClient } from './ApiClient';

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export class AuthApi {
  constructor(private readonly client: ApiClient) {}

  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await this.client.post<LoginResponse>('/auth/login', { email, password });
    this.client.setToken(res.token);
    return res;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout').catch(() => {});
    this.client.clearToken();
  }

  async me(): Promise<LoginResponse['user']> {
    return this.client.get('/auth/me');
  }

  async rawLogin(email: string, password: string) {
    return this.client.raw('POST', '/auth/login', { email, password });
  }
}
