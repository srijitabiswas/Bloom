import { Navigate, Outlet } from 'react-router';
import { useCurrentUser } from '../features/auth/hooks';

export function ProtectedRoute() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-cream text-ink-soft">Loading…</div>;
  }

  // No login page to send someone to anymore — if there's no session,
  // the landing page's "Get started" button is the only way to get one.
  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
