import React, { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { useToast } from '../context/ToastContext';
import { ProjectFormData } from '../types';

const empty: ProjectFormData = {
  name: '', description: '', status: 'active', priority: 'medium',
  startDate: '', endDate: '', budget: '', tags: '',
};

interface FieldErrors { [k: string]: string }

export const ProjectFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState<ProjectFormData>(empty);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    projectsApi.get(id!).then(p => {
      setForm({
        name: p.name, description: p.description, status: p.status,
        priority: p.priority, startDate: p.startDate, endDate: p.endDate ?? '',
        budget: String(p.budget), tags: p.tags.join(', '),
      });
      setIsLoading(false);
    }).catch(() => { showToast('error', 'Failed to load project'); navigate('/projects'); });
  }, [id, isEdit, navigate, showToast]);

  const set = (k: keyof ProjectFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setFieldErrors(fe => { const n = { ...fe }; delete n[k]; return n; });
  };

  const validate = (): boolean => {
    const errs: FieldErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    else if (form.name.trim().length > 100) errs.name = 'Name must not exceed 100 characters.';
    if (form.endDate && form.startDate && form.endDate < form.startDate) errs.endDate = 'End date must be after start date.';
    if (form.budget && isNaN(Number(form.budget))) errs.budget = 'Budget must be a number.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    if (!validate()) return;
    setIsSubmitting(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      startDate: form.startDate,
      endDate: form.endDate,
      budget: Number(form.budget) || 0,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    try {
      if (isEdit) {
        await projectsApi.update(id!, payload);
        showToast('success', 'Project updated', `"${payload.name}" was saved.`);
      } else {
        await projectsApi.create(payload);
        showToast('success', 'Project created', `"${payload.name}" was added.`);
      }
      navigate('/projects');
    } catch (err: unknown) {
      const e = err as Error & { fields?: { field: string; message: string }[] };
      if (e.fields) {
        const errs: FieldErrors = {};
        e.fields.forEach(f => { errs[f.field] = f.message; });
        setFieldErrors(errs);
      } else {
        setGlobalError(e.message ?? 'Unexpected error. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="loading-container"><div className="spinner spinner-dark" /></div>;

  return (
    <div data-testid="project-form-page">
      <div className="page-header">
        <div>
          <h2>{isEdit ? 'Edit Project' : 'New Project'}</h2>
          <p>{isEdit ? 'Update the project details below.' : 'Fill in the details to create a new project.'}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit} noValidate data-testid="project-form">
          <div className="card-body">
            {globalError && (
              <div className="login-error" role="alert" data-testid="form-global-error">{globalError}</div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Project name <span className="required">*</span>
              </label>
              <input
                id="name" type="text" className={`form-control${fieldErrors.name ? ' error' : ''}`}
                value={form.name} onChange={set('name')}
                placeholder="Enter project name" data-testid="field-name"
              />
              {fieldErrors.name && <div className="form-error" data-testid="error-name">{fieldErrors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Description</label>
              <textarea
                id="description" className="form-control" value={form.description} onChange={set('description')}
                placeholder="What is this project about?" data-testid="field-description"
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="status">Status</label>
                <select id="status" className="form-control" value={form.status} onChange={set('status')} data-testid="field-status">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="priority">Priority</label>
                <select id="priority" className="form-control" value={form.priority} onChange={set('priority')} data-testid="field-priority">
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="startDate">Start date</label>
                <input
                  id="startDate" type="date" className="form-control"
                  value={form.startDate} onChange={set('startDate')} data-testid="field-start-date"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="endDate">End date</label>
                <input
                  id="endDate" type="date"
                  className={`form-control${fieldErrors.endDate ? ' error' : ''}`}
                  value={form.endDate} onChange={set('endDate')} data-testid="field-end-date"
                />
                {fieldErrors.endDate && <div className="form-error" data-testid="error-end-date">{fieldErrors.endDate}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="budget">Budget (USD)</label>
              <input
                id="budget" type="number" min="0"
                className={`form-control${fieldErrors.budget ? ' error' : ''}`}
                value={form.budget} onChange={set('budget')} placeholder="0"
                data-testid="field-budget"
              />
              {fieldErrors.budget && <div className="form-error" data-testid="error-budget">{fieldErrors.budget}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tags">Tags</label>
              <input
                id="tags" type="text" className="form-control"
                value={form.tags} onChange={set('tags')}
                placeholder="design, frontend, ux (comma-separated)" data-testid="field-tags"
              />
              <div className="form-hint">Separate tags with commas</div>
            </div>
          </div>

          <div className="card-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} data-testid="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting} data-testid="submit-btn">
              {isSubmitting ? <><span className="spinner" />{isEdit ? 'Saving…' : 'Creating…'}</> : (isEdit ? 'Save changes' : 'Create project')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
