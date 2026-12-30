import { Menu, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

interface TopbarProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
}

export function Topbar({ title, subtitle, onOpenMobileMenu }: TopbarProps) {
  const navigate = useNavigate();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)] px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-[var(--ks-radius-sm)] p-1.5 text-[var(--ks-text-secondary)] hover:bg-[var(--ks-bg-panel-hover)] hover:text-[var(--ks-text-primary)] md:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-semibold text-[var(--ks-text-primary)]">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden sm:block text-xs text-[var(--ks-text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <Button onClick={() => navigate('/new-analysis')}>
        <PlusCircle className="h-4 w-4" aria-hidden="true" />
        <span>New Analysis</span>
      </Button>
    </header>
  );
}
