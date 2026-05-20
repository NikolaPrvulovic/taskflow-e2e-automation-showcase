import React, { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { ToastContainer } from './Toast';

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="app-layout">
    <Sidebar />
    <div className="main-wrapper">
      <main className="page-content" data-testid="page-content">
        {children}
      </main>
    </div>
    <ToastContainer />
  </div>
);
