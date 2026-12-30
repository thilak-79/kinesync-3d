import { fastApiSessionService } from './fastApiSessionService';
import { mockSessionService } from './mockSessionService';
import type { SessionService } from './sessionService';

export type DataMode = 'synthetic' | 'backend';

export function getDataMode(): DataMode {
  return localStorage.getItem('ks_data_mode') === 'backend' ? 'backend' : 'synthetic';
}

export function getSessionService(): SessionService {
  return getDataMode() === 'backend' ? fastApiSessionService : mockSessionService;
}
