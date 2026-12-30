import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from '../../assets/branding/BrandMark';
import { getDataMode } from '../../services/sessionServiceFactory';
import { NAV_ITEMS } from './navigation';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={`hidden md:flex flex-col border-r border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)] transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-[var(--ks-border-subtle)] px-4">
        <BrandMark collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-[var(--ks-radius-sm)] p-1 text-[var(--ks-text-secondary)] hover:bg-[var(--ks-bg-panel-hover)] hover:text-[var(--ks-text-primary)] cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPrefix
            ? location.pathname.startsWith(item.matchPrefix)
            : location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-[var(--ks-radius-md)] px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--ks-accent-primary)]/12 text-[var(--ks-accent-primary)] border border-[var(--ks-accent-primary)]/30'
                  : 'text-[var(--ks-text-secondary)] hover:bg-[var(--ks-bg-panel-hover)] hover:text-[var(--ks-text-primary)] border border-transparent'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="border-t border-[var(--ks-border-subtle)] p-4 text-xs text-[var(--ks-text-secondary)]">
          <p className="font-medium text-[var(--ks-text-primary)]">
            Phase 1 · Local Prototype
          </p>
          <p className="mt-0.5">
            {getDataMode() === 'backend'
              ? 'Local FastAPI Backend mode'
              : 'Synthetic demo dataset active'}
          </p>
        </div>
      )}
    </aside>
  );
}
