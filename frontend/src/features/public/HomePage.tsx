import { Activity, ArrowRight, Camera, Clapperboard, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import squatWireframe from '../../assets/branding/squat-wireframe.jpg';
import { BrandMark } from '../../assets/branding/BrandMark';
import { Button } from '../../components/ui/Button';

const STEPS = [
  {
    num: '01',
    title: 'Record Two Views',
    description: 'Capture the movement using two fixed smartphones.',
    icon: Camera,
  },
  {
    num: '02',
    title: 'Align the Recordings',
    description: 'Attach camera calibration and verify synchronization.',
    icon: Clapperboard,
  },
  {
    num: '03',
    title: 'Review in 3D',
    description: 'Inspect the reconstructed skeleton, joint angles and movement repetitions.',
    icon: Activity,
  },
];

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ks-bg-canvas)] text-[var(--ks-text-primary)]">
      <header className="border-b border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandMark />
          <div className="flex items-center gap-3">
            <a
              href="#how-it-works"
              className="hidden sm:inline-block text-sm text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)]"
            >
              How It Works
            </a>
            <Button variant="secondary" onClick={() => navigate('/login')}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center rounded-full border border-[var(--ks-accent-primary)]/40 bg-[var(--ks-accent-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--ks-accent-primary)]">
              Dual-camera motion analysis
            </span>
            <h1 className="text-4xl font-bold tracking-tight leading-[1.08] sm:text-5xl lg:text-6xl">
              See movement in <span className="text-[var(--ks-accent-primary)]">3D</span>.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--ks-text-secondary)]">
              Turn two smartphone recordings into a 3D squat review. Inspect joint angles, compare repetitions and share a training report.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button onClick={() => navigate('/demo')}>
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>Explore Demo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="secondary" onClick={() => navigate('/demo/coach')}>
                <span>View Dashboards</span>
              </Button>
            </div>
            <p className="text-xs text-[var(--ks-text-secondary)]">
              Synthetic demo · No account or camera needed
            </p>
          </div>

          <div className="relative flex justify-center">
            <img
              src={squatWireframe}
              alt="3D wireframe athlete performing a bodyweight squat with joint markers"
              className="w-full max-w-md rounded-[var(--ks-radius-lg)] object-contain"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)]/90 px-3 py-1 text-xs text-[var(--ks-text-primary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ks-accent-primary)]" />
              Bodyweight squat · Illustration
            </span>
          </div>
        </section>

        <section id="how-it-works" className="mt-16 border-t border-[var(--ks-border-subtle)] pt-10">
          <h2 className="text-lg font-semibold">How It Works</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-[var(--ks-radius-lg)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <Icon className="h-5 w-5 text-[var(--ks-accent-primary)]" aria-hidden="true" />
                    <span className="text-xs font-semibold tabular-nums text-[var(--ks-text-secondary)]">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ks-text-secondary)]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--ks-border-subtle)] bg-[var(--ks-bg-sidebar)] py-6 text-center text-xs text-[var(--ks-text-secondary)]">
        KineSync 3D · Team Veytrix · University of Peradeniya
      </footer>
    </div>
  );
}
