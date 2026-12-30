import { Info, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthLayout } from './components/AuthLayout';
import { DemoAccess } from './components/DemoAccess';
import { PasswordField } from './components/PasswordField';

export function SignInPage() {
  return (
    <AuthLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Sign in to KineSync 3D</h1>
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--ks-text-secondary)]">
            <Info className="h-4 w-4 text-[var(--ks-accent-comparison)]" aria-hidden="true" />
            <span>Account sign-in isn&apos;t connected yet. Explore the demo without an account.</span>
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <div>
            <label htmlFor="signin-email" className="block text-xs font-medium text-[var(--ks-text-secondary)]">
              Email address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ks-text-secondary)]"
                aria-hidden="true"
              />
              <input
                id="signin-email"
                type="email"
                disabled
                placeholder="you@example.com"
                className="w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[#0C1624]/80 py-2.5 pl-10 pr-3 text-sm text-[var(--ks-text-primary)] placeholder:text-[var(--ks-text-secondary)]/60 opacity-60 cursor-not-allowed"
              />
            </div>
          </div>

          <PasswordField id="signin-password" label="Password" disabled />

          <button
            type="submit"
            disabled
            className="flex w-full items-center justify-center gap-2 rounded-[var(--ks-radius-md)] bg-[#1F334D] py-2.5 text-sm font-medium text-[var(--ks-text-secondary)] opacity-75 cursor-not-allowed"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </button>
        </form>

        <DemoAccess />

        <p className="text-center text-xs text-[var(--ks-text-secondary)]">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-[var(--ks-accent-primary)] hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
