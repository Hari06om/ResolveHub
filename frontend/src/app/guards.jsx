import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { PageLoader } from '../components/common/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_HOME } from '../utils/constants.js';

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <PageLoader label="Loading ResolveHub…" />
    </div>
  );
}

/** Requires a signed-in user. UI guard only — the API enforces access itself. */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Restricts a route subtree to the given roles; others go to their own home. */
export function RequireRole({ roles }) {
  const { user } = useAuth();
  if (!roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { status, user } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to={ROLE_HOME[user.role]} replace />;
  return <Outlet />;
}

/** "/" shows the public landing page, or sends signed-in users to their workspace. */
export function HomeRoute({ landing }) {
  const { status, user } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to={ROLE_HOME[user.role]} replace />;
  return <Suspense fallback={<FullPageLoader />}>{landing}</Suspense>;
}
