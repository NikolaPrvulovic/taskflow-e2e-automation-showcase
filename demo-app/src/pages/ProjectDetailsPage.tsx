import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { Project, Attachment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FileUpload } from '../components/FileUpload';
import { ConfirmModal } from '../components/Modal';

const statusBadge = (s: string) => <span className={`badge badge-${s}`}>{s}</span>;
const priorityBadge = (p: string) => <span className={`badge badge-${p}`}>{p}</span>;

export const ProjectDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState<(Project & { attachments: Attachment[] }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    projectsApi.get(id!)
      .then(setProject)
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load project'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleDelete = async () => {
    try {
      await projectsApi.delete(id!);
      showToast('success', 'Project deleted');
      navigate('/projects');
    } catch (e) {
      showToast('error', 'Delete failed', e instanceof Error ? e.message : 'Unknown error');
    }
  };

  if (isLoading) return <div className="loading-container"><div className="spinner spinner-dark" /></div>;

  if (error) return (
    <div>
      <div className="error-state" data-testid="project-error">
        <span className="error-state-icon">⚠</span>
        <div className="error-state-text">
          <h4>Failed to load project</h4>
          <p>{error}</p>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <Link to="/projects" className="btn btn-secondary">← Back to Projects</Link>
      </div>
    </div>
  );

  if (!project) return null;

  return (
    <div data-testid="project-details-page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Link to="/projects" className="text-muted text-sm">Projects</Link>
            <span className="text-muted">›</span>
            <span className="text-sm">{project.name}</span>
          </div>
          <h2 data-testid="project-title">{project.name}</h2>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            {statusBadge(project.status)}
            {priorityBadge(project.priority)}
          </div>
        </div>
        <div className="page-header-actions">
          {hasRole('admin', 'manager') && (
            <Link to={`/projects/${id}/edit`} className="btn btn-secondary" data-testid="edit-btn">✎ Edit</Link>
          )}
          {hasRole('admin') && (
            <button
              className="btn btn-danger"
              onClick={() => setShowDeleteConfirm(true)}
              data-testid="delete-btn"
            >
              🗑 Delete
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
        <div>
          {project.description && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header"><h3>Description</h3></div>
              <div className="card-body">
                <p style={{ whiteSpace: 'pre-wrap' }} data-testid="project-description">{project.description}</p>
              </div>
            </div>
          )}

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><h3>Progress</h3></div>
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="progress-bar" style={{ height: 10 }}>
                  <div className="progress-bar-fill" style={{ width: `${project.progress}%` }} />
                </div>
                <strong data-testid="project-progress">{project.progress}%</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Attachments</h3>
            </div>
            <div className="card-body">
              <FileUpload
                projectId={project.id}
                attachments={project.attachments}
                onAttachmentsChange={atts => setProject(p => p ? { ...p, attachments: atts } : p)}
                readOnly={!hasRole('admin', 'manager')}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Details</h3></div>
          <div className="card-body">
            <dl className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
              {[
                ['Owner', project.owner],
                ['Start date', project.startDate || '—'],
                ['End date', project.endDate || '—'],
                ['Budget', project.budget ? `$${project.budget.toLocaleString()}` : '—'],
                ['Created', new Date(project.createdAt).toLocaleDateString()],
                ['Updated', new Date(project.updatedAt).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={label} className="detail-item" style={{ paddingBottom: 12 }}>
                  <dt>{label}</dt>
                  <dd data-testid={`detail-${label?.toString().toLowerCase().replace(/\s/g, '-')}`}>{value}</dd>
                </div>
              ))}
              {project.tags.length > 0 && (
                <div className="detail-item">
                  <dt>Tags</dt>
                  <dd>
                    <div className="tags-list" data-testid="project-tags">
                      {project.tags.map(t => (
                        <span key={t} className="badge badge-tag">{t}</span>
                      ))}
                    </div>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete project"
        message={`Are you sure you want to delete "${project.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
