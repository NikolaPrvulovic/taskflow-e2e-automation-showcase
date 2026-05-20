import React, { useState, FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) return <div className="loading-container"><div className="spinner spinner-dark" /></div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('Email is required.'); return; }
    if (!password) { setError('Password is required.'); return; }
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card" data-testid="login-form">
        <div className="login-logo">
          <div className="brand-icon">T</div>
          <h1>TaskFlow Portal</h1>
        </div>
        <p className="login-subtitle">Sign in to your account to continue</p>

        {error && (
          <div className="login-error" role="alert" data-testid="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              data-testid="email-input"
              aria-label="Email address"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              data-testid="password-input"
              aria-label="Password"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={isSubmitting}
            data-testid="login-submit-btn"
          >
            {isSubmitting ? <><span className="spinner" />Signing in…</> : 'Sign in'}
          </button>
        </form>

        <div className="login-hint">
          <p><strong>Demo credentials:</strong></p>
          <p><code>admin@showcase.dev</code> / <code>Admin123!</code></p>
          <p><code>manager@showcase.dev</code> / <code>Manager123!</code></p>
          <p><code>viewer@showcase.dev</code> / <code>Viewer123!</code></p>
        </div>
      </div>
    </div>
  );
};
