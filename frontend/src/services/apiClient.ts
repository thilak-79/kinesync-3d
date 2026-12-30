/**
 * Typed FastAPI client for KineSync 3D local backend.
 * Reads configured URL from localStorage ('ks_api_url') or VITE_API_BASE_URL.
 */
export const DEFAULT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api';

export function getApiBaseUrl(): string {
  return localStorage.getItem('ks_api_url') || DEFAULT_API_BASE_URL;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${getApiBaseUrl()}${path}`, init);
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, text || `HTTP ${res.status}`);
  }
  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  getHealth: (signal?: AbortSignal) =>
    request<{ status: string; model_ready?: boolean }>('/health', { signal }),
  listSessions: (signal?: AbortSignal) =>
    request<Array<Record<string, unknown>>>('/sessions', { signal }),
  createSession: (body: { label: string; athlete_code: string; exercise: 'squat' }) =>
    request<{ id: string }>('/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  getSessionStatus: (id: string, signal?: AbortSignal) =>
    request<{ status: string; progress?: number; stage?: string }>(
      `/sessions/${id}/status`,
      { signal },
    ),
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
  listCalibrations: (signal?: AbortSignal) =>
    request<Array<Record<string, unknown>>>('/calibrations', { signal }),
  registerCalibration: (payload: unknown) =>
    request<{ calibration_id: string }>('/calibrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  attachCalibration: (id: string, calibrationId: string) =>
    request<void>(`/sessions/${id}/calibration`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ calibration_id: calibrationId }),
    }),
  saveSync: (
    id: string,
    sync: { method: string; offset_s: number; scale: number; verified: boolean },
  ) =>
    request<void>(`/sessions/${id}/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sync),
    }),
  getSync: (id: string, signal?: AbortSignal) =>
    request<{ method?: string; offset_s: number; scale: number; verified: boolean }>(
      `/sessions/${id}/sync`,
      { signal },
    ),
  triggerPose: (id: string) =>
    request<{ status: string }>(`/sessions/${id}/pose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ max_inference_fps: 30, overlay: false }),
    }),
  submitReconstruction: (id: string, payload: unknown) =>
    request<{ status: string }>(`/sessions/${id}/reconstruction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  triggerAnalysis: (id: string) =>
    request<{ status: string }>(`/sessions/${id}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }),
  getResults: (id: string, signal?: AbortSignal) =>
    request<Record<string, unknown>>(`/sessions/${id}/results`, { signal }),
};
