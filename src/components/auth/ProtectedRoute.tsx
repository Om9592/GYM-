import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole: 'admin' | 'member';
}) {
  const { user, isAdmin, authReady, loadingProfile, logout } = useAuth();
  const location = useLocation();

  if (!authReady || loadingProfile) {
    return (
      <div className="min-h-screen bg-[#090B0A] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-white/[0.12] border-t-[#C6FF3D] animate-spin" />
          <p className="text-sm text-[#929A91]">Verifying club access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requiredRole === 'admin' && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#090B0A] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#111512] border border-white/[0.09] p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold tracking-tight">Admin access required</h1>
          <p className="text-sm text-[#929A91] leading-relaxed mt-3 mb-6">
            Your account ({user.email}) is registered as a Gym Member and cannot access the administrative management console. Security rules strictly enforce this boundary on the backend.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/member"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
            >
              Go to Member Portal
            </Link>
            <button
              onClick={() => void logout()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-white/[0.12] text-sm text-white hover:bg-white/[0.05] transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
