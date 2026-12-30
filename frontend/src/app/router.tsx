import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { CalibrationPage } from '../features/calibration/CalibrationPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { SessionHistoryPage } from '../features/history/SessionHistoryPage';
import { MotionStudioPage } from '../features/motion-studio/MotionStudioPage';
import { NewAnalysisPage } from '../features/new-analysis/NewAnalysisPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { VideoSyncPage } from '../features/sync/VideoSyncPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'new-analysis', element: <NewAnalysisPage /> },
      { path: 'calibration', element: <CalibrationPage /> },
      { path: 'sync', element: <VideoSyncPage /> },
      { path: 'history', element: <SessionHistoryPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'studio/:sessionId', element: <MotionStudioPage /> },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);
