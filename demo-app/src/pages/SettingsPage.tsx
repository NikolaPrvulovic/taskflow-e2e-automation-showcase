import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const SettingsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState(user?.notificationsEnabled ?? true);
  const [theme, setTheme] = useState(user?.theme ?? 'light');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 600));
    setIsSaving(false);
    showToast('success', 'Settings saved', 'Your preferences have been updated.');
  };

  if (!user) return null;

  return (
    <div data-testid="settings-page">
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p>Manage your account preferences</p>
        </div>
      </div>

      <div style={{ maxWidth: 640 }}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><h3>Profile</h3></div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div className="sidebar-avatar" style={{ width: 56, height: 56, fontSize: '1.25rem' }}
                data-testid="profile-avatar">{user.avatarInitials}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.0625rem' }} data-testid="profile-name">{user.name}</div>
                <div className="text-muted text-sm" data-testid="profile-email">{user.email}</div>
                <span className={`badge badge-role-${user.role}`} style={{ marginTop: 4 }} data-testid="profile-role">{user.role}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Preferences</h3></div>
          <div className="card-body">
            <div className="settings-section">
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Email notifications</div>
                  <div className="settings-row-hint">Receive project updates via email</div>
                </div>
                <label className="toggle" aria-label="Toggle email notifications">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={e => setNotifications(e.target.checked)}
                    data-testid="notifications-toggle"
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Theme</div>
                  <div className="settings-row-hint">Choose your display theme</div>
                </div>
                <select
                  className="form-control"
                  value={theme}
                  onChange={e => setTheme(e.target.value as 'light' | 'dark')}
                  style={{ width: 'auto' }}
                  data-testid="theme-select"
                  aria-label="Theme"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={isSaving}
                data-testid="save-settings-btn"
              >
                {isSaving ? <><span className="spinner" />Saving…</> : 'Save settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
