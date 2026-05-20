import React from 'react';
import { Link } from 'react-router-dom';

export const UnauthorizedPage = () => (
  <div className="unauthorized-page" data-testid="unauthorized-page">
    <div className="icon">🔒</div>
    <h2>Access Denied</h2>
    <p>You don't have permission to view this page. Contact your administrator if you believe this is a mistake.</p>
    <Link to="/dashboard" className="btn btn-secondary" style={{ marginTop: 24, display: 'inline-flex' }}>
      ← Go to Dashboard
    </Link>
  </div>
);
