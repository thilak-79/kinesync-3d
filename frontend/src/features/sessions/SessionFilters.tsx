import type { QualityStatus } from '../../types/quality';
import { Button } from '../../components/ui/Button';
import { SearchInput } from '../../components/ui/SearchInput';

interface SessionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  quality: QualityStatus | 'all';
  onQualityChange: (value: QualityStatus | 'all') => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

export function SessionFilters({
  search,
  onSearchChange,
  quality,
  onQualityChange,
  onClear,
  hasActiveFilters,
}: SessionFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by session ID or label..."
      />

      <select
        aria-label="Filter by measurement quality"
        value={quality}
        onChange={(e) => onQualityChange(e.target.value as QualityStatus | 'all')}
        className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm text-[var(--ks-text-primary)] focus:border-[var(--ks-accent-primary)] focus:outline-none"
      >
        <option value="all">All quality levels</option>
        <option value="reliable">Reliable</option>
        <option value="review">Review</option>
        <option value="unavailable">Unavailable</option>
      </select>

      {hasActiveFilters && (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
