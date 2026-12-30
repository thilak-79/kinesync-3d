import { useState } from 'react';
import { Panel } from '../../components/ui/Panel';
import { DEFAULT_API_BASE_URL } from '../../services/apiClient';

export function SettingsPage() {
  const [mode, setMode] = useState<'synthetic' | 'backend'>(
    () => (localStorage.getItem('ks_data_mode') as 'synthetic' | 'backend') || 'synthetic',
  );
  const [apiUrl, setApiUrl] = useState(
    () => localStorage.getItem('ks_api_url') || DEFAULT_API_BASE_URL,
  );

  const saveMode = (next: 'synthetic' | 'backend') => {
    setMode(next);
    localStorage.setItem('ks_data_mode', next);
  };

  const saveApiUrl = (next: string) => {
    setApiUrl(next);
    localStorage.setItem('ks_api_url', next);
  };

  return (
    <Panel
      title="Workstation Settings"
      subtitle="Preferences are stored locally in your browser."
    >
      <div className="space-y-4 max-w-xl">
        <div>
          <label className="block text-xs text-[var(--ks-text-secondary)]">Data Mode</label>
          <select
            value={mode}
            onChange={(e) => saveMode(e.target.value as 'synthetic' | 'backend')}
            className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm"
          >
            <option value="synthetic">Synthetic Demo (Offline)</option>
            <option value="backend">Local FastAPI Backend</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-[var(--ks-text-secondary)]">
            Local FastAPI Base URL
          </label>
          <input
            value={apiUrl}
            onChange={(e) => saveApiUrl(e.target.value)}
            className="mt-1 w-full rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] px-3 py-2 text-sm"
          />
        </div>
      </div>
    </Panel>
  );
}
