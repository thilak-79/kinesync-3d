import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MobileNavigation } from './MobileNavigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

function getPageMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith('/studio')) {
    return {
      title: 'Motion Studio',
      subtitle: 'Interactive 3D skeleton and synchronized joint-angle graphs.',
    };
  }
  if (pathname.startsWith('/new-analysis')) {
    return {
      title: 'New Analysis',
      subtitle: 'Dual-camera capture & calibration workflow overview',
    };
  }
  if (pathname.startsWith('/history')) {
    return {
      title: 'Session History',
      subtitle: 'Searchable archive of recorded and synthetic sessions',
    };
  }
  return {
    title: 'Dashboard',
    subtitle: 'Sports biomechanics workstation · Bodyweight squat analysis',
  };
}

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const meta = getPageMeta(pathname);

  return (
    <div className="flex min-h-screen bg-[var(--ks-bg-canvas)] text-[var(--ks-text-primary)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />
      <MobileNavigation
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
