import { ArrowRight, Info, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { AuthLayout } from './components/AuthLayout';
import { PasswordField } from './components/PasswordField';
import { RoleSelector, type UserRole } from './components/RoleSelector';

export function SignUpPage() {
  const [role, setRole] = useState<UserRole>('coach');

  return (
    <AuthLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-[var(--ks-text-secondary)]">
            Join KineSync 3D as a coach or athlete.
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--ks-status-warning)]">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>Account registration isn&apos;t connected yet. Explore the demo instead.</span>
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-3.5">
          <RoleSelector role={role} onChange={setRole} />

          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[var(--ks-text-secondary)]">
              Full name
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ks-text-secondary)]"
                aria-hidden="true"
              />
              <input
                id="signup-name"
                type="text"
                disabled
                placeholder="Your full name"
                className="w-full rounded-[var(--ks-radius-md)] border border-[#334155] bg-[#0C1624]/90 py-2.5 pl-10 pr-3 text-sm text-[var(--ks-text-primary)] placeholder:text-[#94A3B8] opacity-75 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-[var(--ks-text-secondary)]">
              Email address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ks-text-secondary)]"
                aria-hidden="true"
              />
              <input
                id="signup-email"
                type="email"
                disabled
                placeholder="you@example.com"
                className="w-full rounded-[var(--ks-radius-md)] border border-[#334155] bg-[#0C1624]/90 py-2.5 pl-10 pr-3 text-sm text-[var(--ks-text-primary)] placeholder:text-[#94A3B8] opacity-75 cursor-not-allowed"
              />
            </div>
          </div>

          <PasswordField id="signup-password" label="Password" disabled />
          <PasswordField id="signup-confirm" label="Confirm password" disabled />

          <Button type="submit" disabled className="w-full py-2.5 !opacity-90">
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="text-center text-xs text-[var(--ks-text-secondary)]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[var(--ks-accent-primary)] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
