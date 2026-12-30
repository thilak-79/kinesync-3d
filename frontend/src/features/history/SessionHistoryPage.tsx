import { useMemo, useState } from 'react';
import { ErrorState } from '../../components/ui/ErrorState';
import { Panel } from '../../components/ui/Panel';
import { useSessionsList } from '../../hooks/useSession';
import type { QualityStatus } from '../../types/quality';
import { SessionFilters } from '../sessions/SessionFilters';
import { SessionTable } from '../sessions/SessionTable';

export function SessionHistoryPage() {
  const { sessions, loading, error } = useSessionsList();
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
    return <ErrorState title="History unavailable" description={error} />;
  }

  return (
    <Panel
      title="All Recorded & Synthetic Sessions"
      subtitle="Search by session identifier or filter by measurement quality"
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
            Loading session history...
          </p>
        ) : (
          <SessionTable sessions={filtered} onClearFilters={clearFilters} />
        )}
      </div>
    </Panel>
  );
}
