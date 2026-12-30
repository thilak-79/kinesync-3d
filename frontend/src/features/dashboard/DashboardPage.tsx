import { useMemo, useState } from 'react';
import { ErrorState } from '../../components/ui/ErrorState';
import { Panel } from '../../components/ui/Panel';
import { useSession, useSessionsList } from '../../hooks/useSession';
import type { QualityStatus } from '../../types/quality';
import { SessionFilters } from '../sessions/SessionFilters';
import { SessionTable } from '../sessions/SessionTable';
import { FeaturedSession } from './FeaturedSession';

import { getDataMode } from '../../services/sessionServiceFactory';

export function DashboardPage() {
  const isSynthetic = getDataMode() === 'synthetic';
  const { sessions, loading, error, retry } = useSessionsList();
  const { session: featured } = useSession(isSynthetic ? 'KS-SYN-001' : undefined);
  const [search, setSearch] = useState('');
  const [quality, setQuality] = useState<QualityStatus | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchesSearch =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.label.toLowerCase().includes(q);
      const matchesQuality = quality === 'all' || s.quality_status === quality;
      return matchesSearch && matchesQuality;
    });
  }, [sessions, search, quality]);

  const clearFilters = () => {
    setSearch('');
    setQuality('all');
  };

  if (error) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        description={error}
        action={
          <button
            type="button"
            onClick={retry}
            className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)] px-4 py-2 text-sm font-medium text-[var(--ks-text-primary)] hover:bg-[var(--ks-bg-panel-hover)] cursor-pointer"
          >
            Retry
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {featured && <FeaturedSession session={featured} />}

      <Panel
        title="Recent Sessions"
        subtitle="Select a session to inspect synchronized pose and joint angles"
      >
        <div className="space-y-4">
          <SessionFilters
            search={search}
            onSearchChange={setSearch}
            quality={quality}
            onQualityChange={setQuality}
            onClear={clearFilters}
            hasActiveFilters={search !== '' || quality !== 'all'}
          />

          {loading ? (
            <p className="text-sm text-[var(--ks-text-secondary)]">
              Loading sessions...
            </p>
          ) : (
            <SessionTable sessions={filtered} onClearFilters={clearFilters} />
          )}
        </div>
      </Panel>
    </div>
  );
}
