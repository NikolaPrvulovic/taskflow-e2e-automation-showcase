import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const ENV = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
  apiUrl: process.env.API_URL ?? 'http://localhost:3001',
  headless: process.env.HEADLESS !== 'false',
  admin: {
    email: process.env.ADMIN_EMAIL ?? 'admin@showcase.dev',
    password: process.env.ADMIN_PASSWORD ?? 'Admin123!',
  },
  manager: {
    email: process.env.MANAGER_EMAIL ?? 'manager@showcase.dev',
    password: process.env.MANAGER_PASSWORD ?? 'Manager123!',
  },
  viewer: {
    email: process.env.VIEWER_EMAIL ?? 'viewer@showcase.dev',
    password: process.env.VIEWER_PASSWORD ?? 'Viewer123!',
  },
} as const;

export const STORAGE_STATE = {
  admin: 'playwright-auth/admin.json',
  manager: 'playwright-auth/manager.json',
  viewer: 'playwright-auth/viewer.json',
} as const;
