import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { ClaimModal } from '../components/ClaimModal';
import { apiClient } from '../services/apiClient';

describe('ClaimModal', () => {
  const sampleItem = {
    _id: 'item-42',
    title: 'Black Sony Wireless Headphones',
    type: 'found',
    location: 'Main Campus Library'
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders accessible claim dialog and triggers onClose when Cancel is clicked', () => {
    const onClose = vi.fn();
    render(<ClaimModal item={sampleItem} onClose={onClose} onSuccess={vi.fn()} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Submit Ownership Claim')).toBeInTheDocument();
    expect(screen.getByText(/Black Sony Wireless Headphones/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('submits claim payload to /api/claims and calls onSuccess and onClose', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({ claim: { _id: 'c1' } });
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    render(<ClaimModal item={sampleItem} onClose={onClose} onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(/Proof of ownership/i), {
      target: { value: 'Small scratch on left earcup and sticker inside case.' }
    });
    fireEvent.change(screen.getByLabelText(/Preferred contact/i), {
      target: { value: 'ajazabdullah15@gmail.com' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Claim' }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith('/api/claims', {
        itemId: 'item-42',
        proofDetails: 'Small scratch on left earcup and sticker inside case.',
        contactInfo: 'ajazabdullah15@gmail.com'
      });
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
