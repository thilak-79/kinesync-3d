import { createContext, useContext } from 'react';

export interface VideoSlot {
  file: File;
  url: string;
}

export interface AnalysisSetupState {
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  label: string;
  setLabel: (v: string) => void;
  athleteCode: string;
  setAthleteCode: (v: string) => void;
  consent: boolean;
  setConsent: (v: boolean) => void;
  videoA: VideoSlot | null;
  videoB: VideoSlot | null;
  selectVideo: (camera: 'A' | 'B', file: File) => void;
  clearVideo: (camera: 'A' | 'B') => void;
  uploadedA: boolean;
  setUploadedA: (v: boolean) => void;
  uploadedB: boolean;
  setUploadedB: (v: boolean) => void;
  calibrationId: string | null;
  setCalibrationId: (id: string | null) => void;
  syncConfirmed: boolean;
  setSyncConfirmed: (v: boolean) => void;
  resetSetup: () => void;
}

export const AnalysisSetupContext = createContext<AnalysisSetupState | null>(null);

export function useAnalysisSetup() {
  const ctx = useContext(AnalysisSetupContext);
  if (!ctx) {
    throw new Error('useAnalysisSetup must be used within AnalysisSetupProvider');
  }
  return ctx;
}
