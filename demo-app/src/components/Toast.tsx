import React from 'react';
import { useToast } from '../context/ToastContext';

const icons = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

export const ToastContainer = () => {
  const { toasts, dismissToast } = useToast();
  if (!toasts.length) return null;
  return (
    <div className="toast-container" data-testid="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`} role="alert" data-testid="toast">
          <span style={{ fontSize: '1rem', flexShrink: 0 }}>{icons[t.type]}</span>
          <div className="toast-content">
            <div className="toast-title" data-testid="toast-title">{t.title}</div>
            {t.message && <div className="toast-message" data-testid="toast-message">{t.message}</div>}
          </div>
          <button
            className="toast-close"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};
