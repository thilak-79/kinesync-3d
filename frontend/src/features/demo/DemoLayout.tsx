import { Activity, LogOut, User, Users } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandMark } from '../../assets/branding/BrandMark';
import { Button } from '../../components/ui/Button';

const DEMO_LINKS = [
  { label: 'Motion Studio', to: '/demo', icon: Activity, end: true },
  { label: 'Coach View', to: '/demo/coach', icon: Users, end: false },
  { label: 'Athlete View', to: '/demo/athlete', icon: User, end: false },
];

export function DemoLayout() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ks-bg-canvas)] text-[var(--ks-text-primary)]">
      <header className="border-b border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="rounded-full border border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--ks-status-warning)]">
              Synthetic demo — sample data only
            </span>
          </div>

          <nav aria-label="Guest demo navigation" className="flex flex-wrap items-center gap-2">
            {DEMO_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-[var(--ks-radius-md)] px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--ks-accent-primary)]/15 text-[var(--ks-accent-primary)] border border-[var(--ks-accent-primary)]/30'
                        : 'text-[var(--ks-text-secondary)] hover:bg-[var(--ks-bg-panel-hover)] hover:text-[var(--ks-text-primary)] border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <Button variant="ghost" className="px-2.5 py-1.5 text-xs" onClick={() => navigate('/')}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit Demo</span>
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}
