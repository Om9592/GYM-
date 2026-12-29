/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { PlansPage } from './pages/public/PlansPage';
import { TrainersPage } from './pages/public/TrainersPage';
import { FacilitiesPage } from './pages/public/FacilitiesPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { ContactPage } from './pages/public/ContactPage';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminMembersPage } from './pages/admin/AdminMembersPage';
import { AdminAddMemberPage } from './pages/admin/AdminAddMemberPage';
import { AdminPlansPage } from './pages/admin/AdminPlansPage';
import { AdminFeesPage } from './pages/admin/AdminFeesPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminAttendancePage } from './pages/admin/AdminAttendancePage';
import { AdminTrainersPage } from './pages/admin/AdminTrainersPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

import { MemberDashboardPage } from './pages/member/MemberDashboardPage';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <Routes>
                {/* Public Website + Auth Pages */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/plans" element={<PlansPage />} />
                  <Route path="/trainers" element={<TrainersPage />} />
                  <Route path="/facilities" element={<FacilitiesPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Route>

                {/* Member Portal (Authenticated Member or Admin) */}
                <Route
                  path="/member"
                  element={
                    <ProtectedRoute requiredRole="member">
                      <MemberDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Console (Strictly Protected for Admin Role) */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="members" element={<AdminMembersPage />} />
                  <Route path="members/new" element={<AdminAddMemberPage />} />
                  <Route path="plans" element={<AdminPlansPage />} />
                  <Route path="fees" element={<AdminFeesPage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="attendance" element={<AdminAttendancePage />} />
                  <Route path="trainers" element={<AdminTrainersPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="notifications" element={<AdminNotificationsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
