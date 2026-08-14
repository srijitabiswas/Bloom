import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import LandingPage from './features/landing/LandingPage';
import DashboardPage from './features/dashboard/DashboardPage';
import HabitsPage from './features/habits/HabitsPage';
import MoodPage from './features/mood/MoodPage';
import GardenPage from './features/garden/GardenPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './app/AppLayout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/app" element={<DashboardPage />} />
            <Route path="/app/tasks" element={<Navigate to="/app" replace />} />
            <Route path="/app/habits" element={<HabitsPage />} />
            <Route path="/app/mood" element={<MoodPage />} />
            <Route path="/app/garden" element={<GardenPage />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-cream text-ink-soft">
              Page not found.
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
