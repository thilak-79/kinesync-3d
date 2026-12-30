import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';

interface PasswordFieldProps {
  id: string;
  label: string;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}

export function PasswordField({
  id,
  label,
  disabled = false,
  value,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-[var(--ks-text-secondary)]">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Lock
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ks-text-secondary)]"
          aria-hidden="true"
        />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          disabled={disabled}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          placeholder="••••••••"
          className="w-full rounded-[var(--ks-radius-md)] border border-[#334155] bg-[#0C1624]/90 py-2.5 pl-10 pr-10 text-sm text-[var(--ks-text-primary)] placeholder:text-[#94A3B8] focus:border-[var(--ks-accent-primary)] focus:outline-none disabled:opacity-70 disabled:cursor-not-allowed"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ks-text-secondary)] hover:text-[var(--ks-text-primary)] cursor-pointer"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
