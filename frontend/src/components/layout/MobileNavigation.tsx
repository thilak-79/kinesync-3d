import { X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from '../../assets/branding/BrandMark';
import { NAV_ITEMS } from './navigation';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const location = useLocation();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)] p-4">
        <div className="mb-6 flex items-center justify-between">
          <BrandMark />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-[var(--ks-radius-sm)] p-1 text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchPrefix
              ? location.pathname.startsWith(item.matchPrefix)
              : location.pathname === item.to;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-[var(--ks-radius-md)] px-3 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-[var(--ks-accent-primary)]/12 text-[var(--ks-accent-primary)]'
                    : 'text-[var(--ks-text-secondary)] hover:bg-[var(--ks-bg-panel-hover)] hover:text-[var(--ks-text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
