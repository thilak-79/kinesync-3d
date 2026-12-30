import { Activity, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import squatWireframe from '../../assets/branding/squat-wireframe.jpg';
import { BrandMark } from '../../assets/branding/BrandMark';
import { Button } from '../../components/ui/Button';

export function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-screen bg-[var(--ks-bg-canvas)] text-[var(--ks-text-primary)] lg:grid-cols-12">
      <div className="hidden lg:col-span-7 lg:flex flex-col justify-between border-r border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)] p-10">
        <BrandMark />
        <div className="my-auto flex flex-col items-center">
          <div className="relative w-full max-w-md">
            <img
              src={squatWireframe}
              alt="3D wireframe athlete performing a bodyweight squat with joint markers"
              className="w-full rounded-[var(--ks-radius-lg)] object-contain"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)]/90 px-3 py-1 text-xs text-[var(--ks-text-primary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ks-accent-primary)]" />
              Bodyweight squat · Illustration
            </span>
          </div>
        </div>
        <p className="text-xs text-[var(--ks-text-secondary)]">
          KineSync 3D · Team Veytrix · University of Peradeniya
        </p>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-5">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <BrandMark />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">Sign in to KineSync 3D</h1>
            <p className="mt-2 rounded-[var(--ks-radius-md)] border border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 px-3 py-2 text-xs text-[var(--ks-status-warning)]">
              Account sign-in isn&apos;t connected yet. Explore the demo without an account.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-4 rounded-[var(--ks-radius-lg)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)] p-6"
          >
            <div>
              <label htmlFor="login-email" className="block text-xs text-[var(--ks-text-secondary)]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                disabled
                placeholder="user@team.example"
                className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm opacity-60 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs text-[var(--ks-text-secondary)]">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  disabled
                  placeholder="••••••••"
                  className="w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] py-2 pl-3 pr-10 text-sm opacity-60 cursor-not-allowed"
                />
                <button
                  type="button"
                  disabled
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ks-text-secondary)] opacity-50 cursor-not-allowed"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled className="w-full">
              Sign In
            </Button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[var(--ks-text-secondary)]">
            <span className="h-px flex-1 bg-[var(--ks-border-subtle)]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[var(--ks-border-subtle)]" />
          </div>

          <div className="space-y-3">
            <Button className="w-full" onClick={() => navigate('/demo')}>
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>Explore Demo</span>
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => navigate('/demo/coach')}>
                Coach Preview
              </Button>
              <Button variant="secondary" onClick={() => navigate('/demo/athlete')}>
                Athlete Preview
              </Button>
            </div>
            <Button variant="ghost" className="w-full" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
