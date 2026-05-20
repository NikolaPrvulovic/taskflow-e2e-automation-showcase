export type Role = 'admin' | 'manager' | 'viewer';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  avatarInitials: string;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark';
}

export const USERS: User[] = [
  {
    id: 'usr-1',
    email: 'admin@showcase.dev',
    password: 'Admin123!',
    name: 'Alex Admin',
    role: 'admin',
    avatarInitials: 'AA',
    notificationsEnabled: true,
    theme: 'light',
  },
  {
    id: 'usr-2',
    email: 'manager@showcase.dev',
    password: 'Manager123!',
    name: 'Sarah Manager',
    role: 'manager',
    avatarInitials: 'SM',
    notificationsEnabled: true,
    theme: 'light',
  },
  {
    id: 'usr-3',
    email: 'viewer@showcase.dev',
    password: 'Viewer123!',
    name: 'Victor Viewer',
    role: 'viewer',
    avatarInitials: 'VV',
    notificationsEnabled: false,
    theme: 'light',
  },
];
