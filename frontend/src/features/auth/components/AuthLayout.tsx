import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../../../assets/branding/BrandMark';
import '../styles/auth.css';
import { AuthVisual } from './AuthVisual';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="ks-auth-shell flex min-h-screen flex-col text-[var(--ks-text-primary)]">
      <div
        aria-hidden="true"
        className="ks-auth-grid pointer-events-none fixed inset-x-0 bottom-0 h-56"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">
        <BrandMark />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-6 py-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-6 lg:flex justify-center">
          <AuthVisual />
        </div>
        <div className="mx-auto w-full max-w-md lg:col-span-6 lg:-mt-6">{children}</div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-7xl px-6 py-4 text-xs text-[var(--ks-text-secondary)]">
        KineSync 3D · Team Veytrix · University of Peradeniya
      </footer>
    </div>
  );
}
