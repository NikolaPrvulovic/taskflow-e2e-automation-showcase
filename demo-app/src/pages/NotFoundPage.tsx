import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="not-found" data-testid="not-found-page">
    <h1>404</h1>
    <h2>Page not found</h2>
    <p>The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/dashboard" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 24 }}>
      ← Back to Dashboard
    </Link>
  </div>
);
