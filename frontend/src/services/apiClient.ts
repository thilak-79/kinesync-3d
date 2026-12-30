/**
 * Typed FastAPI client for KineSync 3D local backend.
 * Base URL defaults to http://127.0.0.1:8000/api via VITE_API_BASE_URL.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  getHealth: () => request<{ status: string; model_ready?: boolean }>('/health'),
  listSessions: () => request<Array<Record<string, unknown>>>('/sessions'),
  createSession: (body: { label: string; athlete_code: string; exercise: string }) =>
    request<{ id: string }>('/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  getSessionStatus: (id: string) =>
    request<{ status: string; progress?: number; stage?: string }>(`/sessions/${id}/status`),
  deleteSession: (id: string) =>
    request<void>(`/sessions/${id}`, { method: 'DELETE' }),
  uploadVideo: (id: string, camera: 'A' | 'B', file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ status: string }>(`/sessions/${id}/videos/${camera}`, {
      method: 'POST',
      body: form,
    });
  },
  listCalibrations: () => request<Array<Record<string, unknown>>>('/calibrations'),
  attachCalibration: (id: string, calibrationId: string) =>
    request<void>(`/sessions/${id}/calibration`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ calibration_id: calibrationId }),
    }),
  saveSync: (id: string, sync: { method: string; offset_s: number; scale: number; verified: boolean }) =>
    request<void>(`/sessions/${id}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sync),
    }),
  triggerAnalysis: (id: string) =>
    request<{ status: string }>(`/sessions/${id}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }),
  getResults: (id: string) => request<Record<string, unknown>>(`/sessions/${id}/results`),
};
