import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import { useToast } from '../context/ToastContext';

interface WizardData {
  name: string;
  description: string;
  priority: string;
  status: string;
  startDate: string;
  endDate: string;
  budget: string;
  tags: string;
}

const empty: WizardData = {
  name: '', description: '', priority: 'medium', status: 'active',
  startDate: '', endDate: '', budget: '', tags: '',
};

const steps = ['Project Info', 'Schedule & Budget', 'Tags & Summary', 'Confirm'];

interface StepErrors { [k: string]: string }

export const ProjectWizardPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(empty);
  const [errors, setErrors] = useState<StepErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const set = (k: keyof WizardData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setData(d => ({ ...d, [k]: e.target.value }));
    setErrors(er => { const n = { ...er }; delete n[k]; return n; });
  };

  const validateStep = (): boolean => {
    const errs: StepErrors = {};
    if (step === 0) {
      if (!data.name.trim()) errs.name = 'Project name is required.';
      else if (data.name.length > 100) errs.name = 'Name must not exceed 100 characters.';
      if (!data.priority) errs.priority = 'Priority is required.';
    }
    if (step === 1) {
      if (data.endDate && data.startDate && data.endDate < data.startDate)
        errs.endDate = 'End date must be after start date.';
      if (data.budget && isNaN(Number(data.budget))) errs.budget = 'Budget must be a number.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => { setErrors({}); setStep(s => s - 1); };

  const submit = async () => {
    setIsSubmitting(true);
    try {
      await projectsApi.create({
        name: data.name.trim(),
        description: data.description.trim(),
        priority: data.priority as never,
        status: data.status as never,
        startDate: data.startDate,
        endDate: data.endDate,
        budget: Number(data.budget) || 0,
        tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      showToast('success', 'Project created!', `"${data.name}" was successfully created.`);
      navigate('/projects');
    } catch (e) {
      showToast('error', 'Failed to create project', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tagsArr = data.tags.split(',').map(t => t.trim()).filter(Boolean);

  return (
    <div data-testid="wizard-page">
      <div className="page-header">
        <div>
          <h2>New Project Wizard</h2>
          <p>Create a project step by step</p>
        </div>
      </div>

      {/* Step indicators */}
      <div className="wizard-steps" data-testid="wizard-steps">
        {steps.map((label, i) => (
          <React.Fragment key={label}>
            <div className="wizard-step">
              <div className="wizard-step-indicator">
                <div className={`wizard-step-circle ${i < step ? 'completed' : i === step ? 'active' : ''}`} data-testid={`step-circle-${i}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div className={`wizard-step-label ${i < step ? 'completed' : i === step ? 'active' : ''}`}>{label}</div>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={`wizard-connector${i < step ? ' completed' : ''}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="wizard-content" data-testid="wizard-content">
        {/* Step 0: Project Info */}
        {step === 0 && (
          <div data-testid="wizard-step-0">
            <h3 style={{ marginBottom: 20 }}>Project Information</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="w-name">Project name <span className="required">*</span></label>
              <input id="w-name" type="text" className={`form-control${errors.name ? ' error' : ''}`}
                value={data.name} onChange={set('name')} placeholder="My awesome project" data-testid="wizard-name-input" />
              {errors.name && <div className="form-error" data-testid="wizard-error-name">{errors.name}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="w-desc">Description</label>
              <textarea id="w-desc" className="form-control" value={data.description} onChange={set('description')}
                placeholder="What is this project about?" data-testid="wizard-description-input" />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="w-priority">Priority <span className="required">*</span></label>
                <select id="w-priority" className={`form-control${errors.priority ? ' error' : ''}`}
                  value={data.priority} onChange={set('priority')} data-testid="wizard-priority-select">
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                {errors.priority && <div className="form-error">{errors.priority}</div>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="w-status">Initial status</label>
                <select id="w-status" className="form-control" value={data.status} onChange={set('status')} data-testid="wizard-status-select">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Schedule & Budget */}
        {step === 1 && (
          <div data-testid="wizard-step-1">
            <h3 style={{ marginBottom: 20 }}>Schedule & Budget</h3>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="w-start">Start date</label>
                <input id="w-start" type="date" className="form-control" value={data.startDate} onChange={set('startDate')} data-testid="wizard-start-date" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="w-end">End date</label>
                <input id="w-end" type="date" className={`form-control${errors.endDate ? ' error' : ''}`}
                  value={data.endDate} onChange={set('endDate')} data-testid="wizard-end-date" />
                {errors.endDate && <div className="form-error" data-testid="wizard-error-end-date">{errors.endDate}</div>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="w-budget">Budget (USD)</label>
              <input id="w-budget" type="number" min="0" className={`form-control${errors.budget ? ' error' : ''}`}
                value={data.budget} onChange={set('budget')} placeholder="0" data-testid="wizard-budget-input" />
              {errors.budget && <div className="form-error">{errors.budget}</div>}
            </div>
          </div>
        )}

        {/* Step 2: Tags */}
        {step === 2 && (
          <div data-testid="wizard-step-2">
            <h3 style={{ marginBottom: 20 }}>Tags</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="w-tags">Tags</label>
              <input id="w-tags" type="text" className="form-control" value={data.tags} onChange={set('tags')}
                placeholder="design, frontend, api (comma-separated)" data-testid="wizard-tags-input" />
              <div className="form-hint">Separate tags with commas</div>
            </div>
            {tagsArr.length > 0 && (
              <div className="tags-list" style={{ marginTop: 8 }}>
                {tagsArr.map(t => <span key={t} className="badge badge-tag">{t}</span>)}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div data-testid="wizard-step-3">
            <h3 style={{ marginBottom: 20 }}>Review & Confirm</h3>
            <dl data-testid="wizard-summary">
              {([
                ['Name', data.name],
                ['Description', data.description || '—'],
                ['Priority', data.priority],
                ['Status', data.status],
                ['Start date', data.startDate || '—'],
                ['End date', data.endDate || '—'],
                ['Budget', data.budget ? `$${Number(data.budget).toLocaleString()}` : '—'],
                ['Tags', tagsArr.length ? tagsArr.join(', ') : '—'],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="wizard-summary-row">
                  <dt>{label}</dt>
                  <dd data-testid={`summary-${label.toLowerCase().replace(/\s/g, '-')}`}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="wizard-nav">
          <div>
            {step > 0 && (
              <button className="btn btn-secondary" onClick={back} data-testid="wizard-back-btn">← Back</button>
            )}
          </div>
          <div>
            {step < steps.length - 1 ? (
              <button className="btn btn-primary" onClick={next} data-testid="wizard-next-btn">Next →</button>
            ) : (
              <button className="btn btn-primary" onClick={submit} disabled={isSubmitting} data-testid="wizard-submit-btn">
                {isSubmitting ? <><span className="spinner" />Creating…</> : '✓ Create Project'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
