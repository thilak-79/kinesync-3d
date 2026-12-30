import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AthleteDashboardPreview } from '../features/athlete/AthleteDashboardPreview';
import { CalibrationPage } from '../features/calibration/CalibrationPage';
import { CoachDashboardPreview } from '../features/coach/CoachDashboardPreview';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { DemoLayout } from '../features/demo/DemoLayout';
import { SessionHistoryPage } from '../features/history/SessionHistoryPage';
import { MotionStudioPage } from '../features/motion-studio/MotionStudioPage';
import { NewAnalysisPage } from '../features/new-analysis/NewAnalysisPage';
import { SignInPage } from '../features/auth/SignInPage';
import { SignUpPage } from '../features/auth/SignUpPage';
import { HomePage } from '../features/public/HomePage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { VideoSyncPage } from '../features/sync/VideoSyncPage';
import { MOCK_SESSIONS } from '../mocks/sessions';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <SignInPage /> },
  { path: '/signup', element: <SignUpPage /> },
  {
    path: '/demo',
    element: <DemoLayout />,
    children: [
      { index: true, element: <MotionStudioPage demoSession={MOCK_SESSIONS[0]} /> },
      { path: 'coach', element: <CoachDashboardPreview /> },
      { path: 'athlete', element: <AthleteDashboardPreview /> },
      { path: '*', element: <Navigate to="/demo" replace /> },
    ],
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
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
