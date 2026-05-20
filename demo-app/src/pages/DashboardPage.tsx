import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { projectsApi } from '../api/projects';
import { DashboardStats, Project } from '../types';

const statusBadge = (s: string) => <span className={`badge badge-${s}`}>{s}</span>;
const priorityBadge = (p: string) => <span className={`badge badge-${p}`}>{p}</span>;

export const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    projectsApi.stats()
      .then(setStats)
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load stats'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div data-testid="dashboard-page">
      <div className="page-header">
        <div>
          <h2>Welcome back, {user?.name}!</h2>
          <p>Here's what's happening with your projects today.</p>
        </div>
      </div>

      {isLoading && (
        <div className="loading-container" data-testid="dashboard-loading">
          <div className="spinner spinner-dark" />
          <p>Loading dashboard…</p>
        </div>
      )}

      {error && (
        <div className="error-state" data-testid="dashboard-error">
          <span className="error-state-icon">⚠</span>
          <div className="error-state-text">
            <h4>Failed to load dashboard</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {!isLoading && !error && stats && (
        <>
          <div className="stats-grid" data-testid="stats-grid">
            <div className="stat-card primary" data-testid="stat-total">
              <div className="stat-card-label">Total Projects</div>
              <div className="stat-card-value">{stats.total}</div>
              <div className="stat-card-sub">All time</div>
            </div>
            <div className="stat-card success" data-testid="stat-active">
              <div className="stat-card-label">Active</div>
              <div className="stat-card-value">{stats.active}</div>
              <div className="stat-card-sub">In progress</div>
            </div>
            <div className="stat-card warning" data-testid="stat-inactive">
              <div className="stat-card-label">Inactive</div>
              <div className="stat-card-value">{stats.inactive}</div>
              <div className="stat-card-sub">Pending start</div>
            </div>
            <div className="stat-card danger" data-testid="stat-high-priority">
              <div className="stat-card-label">High Priority</div>
              <div className="stat-card-value">{stats.highPriority}</div>
              <div className="stat-card-sub">Need attention</div>
            </div>
            <div className="stat-card" data-testid="stat-avg-progress">
              <div className="stat-card-label">Avg. Progress</div>
              <div className="stat-card-value">{stats.avgProgress}%</div>
              <div className="stat-card-sub">Across all projects</div>
            </div>
          </div>

          <div className="card" data-testid="recent-activity">
            <div className="card-header">
              <h3>Recent Projects</h3>
              <Link to="/projects" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table aria-label="Recent projects">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentProjects.map((p: Project) => (
                    <tr key={p.id} data-testid="recent-project-row">
                      <td>
                        <Link to={`/projects/${p.id}`} style={{ fontWeight: 600 }}>
                          {p.name}
                        </Link>
                        <div className="text-xs text-muted" style={{ marginTop: 2 }}>{p.owner}</div>
                      </td>
                      <td>{statusBadge(p.status)}</td>
                      <td>{priorityBadge(p.priority)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar">
                            <div className="progress-bar-fill" style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-xs text-muted" style={{ width: 30 }}>{p.progress}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
