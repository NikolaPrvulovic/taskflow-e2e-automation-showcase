import { ENV } from '../../utils/env';

export type UserRole = 'admin' | 'manager' | 'viewer';

export interface TestUser {
  email: string;
  password: string;
  role: UserRole;
  name: string;
}

export const createAdminUser = (): TestUser => ({
  email: ENV.admin.email,
  password: ENV.admin.password,
  role: 'admin',
  name: 'Alex Admin',
});

export const createManagerUser = (): TestUser => ({
  email: ENV.manager.email,
  password: ENV.manager.password,
  role: 'manager',
  name: 'Sarah Manager',
});

export const createViewerUser = (): TestUser => ({
  email: ENV.viewer.email,
  password: ENV.viewer.password,
  role: 'viewer',
  name: 'Victor Viewer',
});

export const createUserByRole = (role: UserRole): TestUser => {
  switch (role) {
    case 'admin': return createAdminUser();
    case 'manager': return createManagerUser();
    case 'viewer': return createViewerUser();
  }
};

export const createInvalidUser = (): Pick<TestUser, 'email' | 'password'> => ({
  email: 'nonexistent@showcase.dev',
  password: 'WrongPassword1!',
});
