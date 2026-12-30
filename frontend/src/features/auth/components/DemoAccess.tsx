import { ArrowRight, User, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';

export function DemoAccess() {
  const navigate = useNavigate();

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs text-[var(--ks-text-secondary)]">
        <span className="h-px flex-1 bg-[var(--ks-border-subtle)]" />
        <span>or</span>
        <span className="h-px flex-1 bg-[var(--ks-border-subtle)]" />
      </div>

      <Button className="w-full py-2.5" onClick={() => navigate('/demo')}>
        <span>Explore Demo</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={() => navigate('/demo/coach')}>
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Coach Preview</span>
        </Button>
        <Button variant="secondary" onClick={() => navigate('/demo/athlete')}>
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Athlete Preview</span>
        </Button>
      </div>
    </div>
  );
}
