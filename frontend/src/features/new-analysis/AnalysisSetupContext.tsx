import { useState, type ReactNode } from 'react';
import {
  AnalysisSetupContext,
  type VideoSlot,
} from './analysisSetupStore';

export function AnalysisSetupProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [label, setLabel] = useState('Bodyweight Squat Trial');
  const [athleteCode, setAthleteCode] = useState('ATH-01');
  const [consent, setConsent] = useState(false);
  const [videoA, setVideoA] = useState<VideoSlot | null>(null);
  const [videoB, setVideoB] = useState<VideoSlot | null>(null);
  const [uploadedA, setUploadedA] = useState(false);
  const [uploadedB, setUploadedB] = useState(false);
  const [calibrationId, setCalibrationId] = useState<string | null>(null);
  const [syncConfirmed, setSyncConfirmed] = useState(false);

  const selectVideo = (camera: 'A' | 'B', file: File) => {
    const url = URL.createObjectURL(file);
    if (camera === 'A') {
      if (videoA) URL.revokeObjectURL(videoA.url);
      setVideoA({ file, url });
      setUploadedA(false);
    } else {
      if (videoB) URL.revokeObjectURL(videoB.url);
      setVideoB({ file, url });
      setUploadedB(false);
    }
    setSyncConfirmed(false);
  };

  const clearVideo = (camera: 'A' | 'B') => {
    if (camera === 'A') {
      if (videoA) URL.revokeObjectURL(videoA.url);
      setVideoA(null);
      setUploadedA(false);
    } else {
      if (videoB) URL.revokeObjectURL(videoB.url);
      setVideoB(null);
      setUploadedB(false);
    }
    setSyncConfirmed(false);
  };

  const resetSetup = () => {
    if (videoA) URL.revokeObjectURL(videoA.url);
    if (videoB) URL.revokeObjectURL(videoB.url);
    setSessionId(null);
    setLabel('Bodyweight Squat Trial');
    setAthleteCode('ATH-01');
    setConsent(false);
    setVideoA(null);
    setVideoB(null);
    setUploadedA(false);
    setUploadedB(false);
    setCalibrationId(null);
    setSyncConfirmed(false);
  };

  return (
    <AnalysisSetupContext.Provider
      value={{
        sessionId,
        setSessionId,
        label,
        setLabel,
        athleteCode,
        setAthleteCode,
        consent,
        setConsent,
        videoA,
        videoB,
        selectVideo,
        clearVideo,
        uploadedA,
        setUploadedA,
        uploadedB,
        setUploadedB,
        calibrationId,
        setCalibrationId,
        syncConfirmed,
        setSyncConfirmed,
        resetSetup,
      }}
    >
      {children}
    </AnalysisSetupContext.Provider>
  );
}
