import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { Project, ProjectsResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/Modal';

const statusBadge = (s: string) => <span className={`badge badge-${s}`}>{s}</span>;
const priorityBadge = (p: string) => <span className={`badge badge-${p}`}>{p}</span>;

const PAGE_SIZE = 5;

export const ProjectsPage = () => {
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState<ProjectsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof Project>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await projectsApi.list({ search, status: statusFilter, priority: priorityFilter, page, limit: PAGE_SIZE });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, priorityFilter, page]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const handleSort = (key: keyof Project) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await projectsApi.delete(deleteTarget.id);
      showToast('success', 'Project deleted', `"${deleteTarget.name}" was removed.`);
      setDeleteTarget(null);
      load();
    } catch (e) {
      showToast('error', 'Delete failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsDeleting(false);
    }
  };

  const sorted = data?.data.slice().sort((a, b) => {
    const av = String(a[sortKey] ?? '');
    const bv = String(b[sortKey] ?? '');
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  }) ?? [];

  const SortIcon = ({ k }: { k: string }) => sortKey === k ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕';

  return (
    <div data-testid="projects-page">
      <div className="page-header">
        <div>
          <h2>Projects</h2>
          <p>Manage your team's projects and track progress</p>
        </div>
        {hasRole('admin', 'manager') && (
          <div className="page-header-actions">
            <Link to="/projects/wizard" className="btn btn-secondary">✦ Wizard</Link>
            <Link to="/projects/new" className="btn btn-primary" data-testid="create-project-btn">＋ New Project</Link>
          </div>
        )}
      </div>

      <form className="toolbar" onSubmit={handleSearch}>
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="search"
            className="form-control"
            placeholder="Search projects…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="search-input"
            aria-label="Search projects"
          />
        </div>
        <select
          className="form-control"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ width: 'auto' }}
          data-testid="status-filter"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
        <select
          className="form-control"
          value={priorityFilter}
          onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}
          style={{ width: 'auto' }}
          data-testid="priority-filter"
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button type="submit" className="btn btn-secondary" data-testid="search-btn">Search</button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); setPage(1); }}
          data-testid="clear-filters-btn"
        >
          Clear
        </button>
      </form>

      {isLoading && (
        <div className="loading-container" data-testid="table-loading">
          <div className="spinner spinner-dark" />
        </div>
      )}

      {error && (
        <div className="error-state" data-testid="table-error">
          <span className="error-state-icon">⚠</span>
          <div className="error-state-text">
            <h4>Failed to load projects</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {sorted.length === 0 ? (
            <div className="empty-state" data-testid="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>No projects found</h3>
              <p>Try adjusting your search or filters, or create a new project.</p>
            </div>
          ) : (
            <div className="table-wrapper" data-testid="projects-table">
              <table aria-label="Projects list">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleSort('name')}>Name<SortIcon k="name" /></th>
                    <th className="sortable" onClick={() => handleSort('status')}>Status<SortIcon k="status" /></th>
                    <th className="sortable" onClick={() => handleSort('priority')}>Priority<SortIcon k="priority" /></th>
                    <th>Progress</th>
                    <th className="sortable" onClick={() => handleSort('owner')}>Owner<SortIcon k="owner" /></th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map(p => (
                    <tr key={p.id} data-testid="project-row" data-project-id={p.id}>
                      <td>
                        <Link to={`/projects/${p.id}`} style={{ fontWeight: 600 }} data-testid="project-name-link">
                          {p.name}
                        </Link>
                        {p.tags.slice(0, 2).map(t => (
                          <span key={t} className="badge badge-tag" style={{ marginLeft: 4, fontSize: '0.7rem' }}>{t}</span>
                        ))}
                      </td>
                      <td>{statusBadge(p.status)}</td>
                      <td>{priorityBadge(p.priority)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div className="progress-bar"><div className="progress-bar-fill" style={{ width: `${p.progress}%` }} /></div>
                          <span className="text-xs text-muted">{p.progress}%</span>
                        </div>
                      </td>
                      <td className="text-sm">{p.owner}</td>
                      <td>
                        <div className="table-actions">
                          <Link to={`/projects/${p.id}`} className="btn btn-ghost btn-sm" title="View" data-testid="view-project-btn">👁</Link>
                          {hasRole('admin', 'manager') && (
                            <Link to={`/projects/${p.id}/edit`} className="btn btn-ghost btn-sm" title="Edit" data-testid="edit-project-btn">✎</Link>
                          )}
                          {hasRole('admin') && (
                            <button
                              className="btn btn-ghost btn-sm"
                              title="Delete"
                              style={{ color: 'var(--color-danger)' }}
                              onClick={() => setDeleteTarget(p)}
                              data-testid="delete-project-btn"
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && data.totalPages > 1 && (
            <div className="pagination" data-testid="pagination">
              <span className="pagination-info">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.total)} of {data.total} projects
              </span>
              <button
                className="pagination-btn"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                data-testid="prev-page-btn"
              >
                ‹ Prev
              </button>
              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  className={`pagination-btn${n === page ? ' active' : ''}`}
                  onClick={() => setPage(n)}
                  data-testid={`page-btn-${n}`}
                >
                  {n}
                </button>
              ))}
              <button
                className="pagination-btn"
                disabled={page === data.totalPages}
                onClick={() => setPage(p => p + 1)}
                data-testid="next-page-btn"
              >
                Next ›
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete project"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel={isDeleting ? 'Deleting…' : 'Delete'}
        isDestructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
