import { CheckCircle2, User, Users } from 'lucide-react';

export type UserRole = 'coach' | 'athlete';

interface RoleSelectorProps {
  role: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
}

export function RoleSelector({ role, onChange, disabled = false }: RoleSelectorProps) {
  const roles: Array<{ id: UserRole; label: string; icon: typeof Users }> = [
    { id: 'coach', label: 'Coach', icon: Users },
    { id: 'athlete', label: 'Athlete', icon: User },
  ];

  return (
    <div>
      <span className="block text-xs font-medium text-[var(--ks-text-secondary)]">
        I am a
      </span>
      <div className="mt-1.5 grid grid-cols-2 gap-3">
        {roles.map((r) => {
          const Icon = r.icon;
          const active = role === r.id;
          return (
            <button
              key={r.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(r.id)}
              className={`flex items-center justify-between rounded-[var(--ks-radius-md)] border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                active
                  ? 'border-[var(--ks-accent-primary)] bg-[var(--ks-accent-primary)]/10 text-[var(--ks-text-primary)]'
                  : 'border-[var(--ks-border-subtle)] bg-[#0C1624]/80 text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{r.label}</span>
              </span>
              {active && (
                <CheckCircle2
                  className="h-4 w-4 text-[var(--ks-accent-primary)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
