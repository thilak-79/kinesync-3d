import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../../services/apiClient';
import { PipelineRunner } from '../PipelineRunner';

describe('PipelineRunner rendered workflow (mocked HTTP)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('advances from created -> pose_ready without page refresh', async () => {
    const getStatus = vi
      .spyOn(apiClient, 'getSessionStatus')
      .mockResolvedValueOnce({ status: 'created' })
      .mockResolvedValueOnce({ status: 'pose_ready' });
    const triggerPose = vi
      .spyOn(apiClient, 'triggerPose')
      .mockResolvedValue({ status: 'processing' });

    const view = render(
      <MemoryRouter>
        <PipelineRunner sessionId="SES-1" calibrationId="CAL-1" />
      </MemoryRouter>,
    );

    const btn = await view.findByRole('button', { name: 'Run Pose Extraction' });
    btn.click();

    await view.findByText(/Awaiting reconstruction/i);
    expect(triggerPose).toHaveBeenCalledWith('SES-1');
    expect(getStatus).toHaveBeenCalledTimes(2);
  });

  it('advances from reconstruction_ready -> completed without page refresh', async () => {
    vi.spyOn(apiClient, 'getSessionStatus')
      .mockResolvedValueOnce({ status: 'reconstruction_ready' })
      .mockResolvedValueOnce({ status: 'completed' });
    const triggerAnalysis = vi
      .spyOn(apiClient, 'triggerAnalysis')
      .mockResolvedValue({ status: 'processing' });

    const view = render(
      <MemoryRouter>
        <PipelineRunner sessionId="SES-2" calibrationId="CAL-1" />
      </MemoryRouter>,
    );

    const btn = await view.findByRole('button', { name: 'Run Biomechanics Analysis' });
    btn.click();

    await view.findByRole('button', { name: 'Open Results in Motion Studio' });
    expect(triggerAnalysis).toHaveBeenCalledWith('SES-2');
  });
});
