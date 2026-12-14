import React, { useContext } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';
import { Button } from './UI';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading, isAuthenticated } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-32 rounded-2xl bg-[var(--color-surface-muted)]" aria-busy="true" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-[var(--color-surface)] p-8 rounded-2xl border border-[var(--color-border)] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-[var(--color-danger)] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[var(--color-fg)]">Access restricted</h1>
          <p className="text-sm text-[var(--color-fg-muted)]">
            Your account role ({user?.role}) does not have permission to open this workspace.
          </p>
          <div className="pt-2">
            <Link to="/catalog">
              <Button variant="secondary">Return to Catalog</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
