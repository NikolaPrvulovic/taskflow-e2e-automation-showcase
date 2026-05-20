import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '⊞' },
  { label: 'Projects', path: '/projects', icon: '📋' },
  { label: 'New Project', path: '/projects/new', icon: '＋' },
  { label: 'Wizard', path: '/projects/wizard', icon: '✦' },
];

const settingsItems = [
  { label: 'Settings', path: '/settings', icon: '⚙' },
];

const roleBadgeClass: Record<string, string> = {
  admin: 'badge-role-admin',
  manager: 'badge-role-manager',
  viewer: 'badge-role-viewer',
};

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar" data-testid="sidebar">
      <div className="sidebar-brand">
        <h1>
          <span className="brand-icon">T</span>
          TaskFlow
        </h1>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <div className="sidebar-section-label">Menu</div>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>Account</div>
        {settingsItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user" data-testid="sidebar-user">
            <div className="sidebar-avatar" aria-hidden="true">{user.avatarInitials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name" data-testid="sidebar-user-name">{user.name}</div>
              <div className={`badge ${roleBadgeClass[user.role]}`} data-testid="sidebar-user-role" style={{ marginTop: 2 }}>
                {user.role}
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              data-testid="logout-btn"
              aria-label="Logout"
              title="Logout"
              style={{ color: 'rgba(255,255,255,0.5)', padding: '4px' }}
            >
              ⏻
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
