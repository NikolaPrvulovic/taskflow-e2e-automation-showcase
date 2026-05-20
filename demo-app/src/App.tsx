import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectFormPage = lazy(() => import('./pages/ProjectFormPage').then(m => ({ default: m.ProjectFormPage })));
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage').then(m => ({ default: m.ProjectDetailsPage })));
const ProjectWizardPage = lazy(() => import('./pages/ProjectWizardPage').then(m => ({ default: m.ProjectWizardPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));

const PageLoader = () => (
  <div className="loading-container">
    <div className="spinner spinner-dark" />
  </div>
);

const App = () => (
  <AuthProvider>
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/unauthorized" element={
              <ProtectedRoute><Layout><UnauthorizedPage /></Layout></ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>
            } />
            <Route path="/projects" element={
              <ProtectedRoute><Layout><ProjectsPage /></Layout></ProtectedRoute>
            } />
            <Route path="/projects/wizard" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}><Layout><ProjectWizardPage /></Layout></ProtectedRoute>
            } />
            <Route path="/projects/new" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}><Layout><ProjectFormPage /></Layout></ProtectedRoute>
            } />
            <Route path="/projects/:id" element={
              <ProtectedRoute><Layout><ProjectDetailsPage /></Layout></ProtectedRoute>
            } />
            <Route path="/projects/:id/edit" element={
              <ProtectedRoute allowedRoles={['admin', 'manager']}><Layout><ProjectFormPage /></Layout></ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute><Layout><SettingsPage /></Layout></ProtectedRoute>
            } />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  </AuthProvider>
);

export default App;
