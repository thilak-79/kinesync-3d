import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { MOCK_SESSIONS } from '../../../mocks/sessions';
import { AthleteDashboardPreview } from '../../athlete/AthleteDashboardPreview';
import { CoachDashboardPreview } from '../../coach/CoachDashboardPreview';
import { MotionStudioPage } from '../../motion-studio/MotionStudioPage';
import { SignInPage } from '../../auth/SignInPage';
import { HomePage } from '../../public/HomePage';

describe('Public pages & Guest Demo mode', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders homepage with headline, Sign In, and Explore Demo', () => {
    const view = render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(view.getByText(/See movement in/i)).toBeTruthy();
    expect(view.getByRole('button', { name: /Explore Demo/i })).toBeTruthy();
    expect(view.getByRole('button', { name: /Sign In/i })).toBeTruthy();
  });

  it('renders common login page with disabled credentials and honest message', () => {
    const view = render(
      <MemoryRouter>
        <SignInPage />
      </MemoryRouter>,
    );
    expect(view.getByText('Sign in to KineSync 3D')).toBeTruthy();
    expect(view.getByText(/Account sign-in isn't connected yet/i)).toBeTruthy();
    const signInBtn = view.getByRole('button', { name: 'Sign In' }) as HTMLButtonElement;
    expect(signInBtn.disabled).toBe(true);
  });

  it('opens /demo with KS-SYN-001 even when backend mode is saved, without altering settings', () => {
    localStorage.setItem('ks_data_mode', 'backend');
    localStorage.setItem('ks_api_url', 'http://127.0.0.1:9000/api');

    const view = render(
      <MemoryRouter initialEntries={['/demo']}>
        <Routes>
          <Route path="/demo" element={<MotionStudioPage demoSession={MOCK_SESSIONS[0]} />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(view.getAllByText(/KS-SYN-001/).length).toBeGreaterThan(0);
    expect(localStorage.getItem('ks_data_mode')).toBe('backend');
    expect(localStorage.getItem('ks_api_url')).toBe('http://127.0.0.1:9000/api');
  });

  it('displays both synthetic sessions in CoachDashboardPreview', () => {
    const view = render(
      <MemoryRouter>
        <CoachDashboardPreview />
      </MemoryRouter>,
    );
    expect(view.getAllByText(/KS-SYN-001/).length).toBeGreaterThan(0);
    expect(view.getByText(/KS-SYN-002/)).toBeTruthy();
  });

  it('updates measurements when selecting Repetition 2 in AthleteDashboardPreview', async () => {
    const view = render(
      <MemoryRouter>
        <AthleteDashboardPreview />
      </MemoryRouter>,
    );
    const rep2Btn = view.getByRole('button', { name: 'Repetition 2' });
    rep2Btn.click();
    expect(await view.findByText('5.30 s')).toBeTruthy();
  });
});
