import { Link, NavLink, Outlet } from 'react-router';
import { LayoutDashboard, Repeat, Sprout, Smile } from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/app', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/app/habits', label: 'Habits', icon: Repeat },
  { to: '/app/garden', label: 'Garden', icon: Sprout },
  { to: '/app/mood', label: 'Mood', icon: Smile },
  // Planner and Statistics join here as they're built — see docs/01-architecture.md.
];

export function AppLayout() {
  return (
    <div className="min-h-screen bg-cream flex">
      <aside className="w-56 shrink-0 border-r border-border bg-surface p-4 flex flex-col">
        <Link to="/" className="font-display text-xl text-ink px-2 mb-6 hover:text-primary transition-colors">
          Bloom
        </Link>
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-lavender text-primary-hover' : 'text-ink-soft hover:bg-surface-alt',
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
