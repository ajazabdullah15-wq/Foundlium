import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ItemCard } from '../components/ItemCard';

const sampleItem = {
  _id: 'item-1',
  title: 'Black Sony Headphones',
  type: 'found',
  category: 'Electronics',
  location: 'Main Campus Library',
  dateOccurred: '2026-11-10T10:00:00.000Z',
  description: 'Found in a grey travel case on the 2nd floor.',
  status: 'open',
  reportedBy: 'user-owner',
  reporterName: 'Sara Khan'
};

describe('ItemCard Component', () => {
  test('displays badges, title, and triggers onClaim for non-owner users', async () => {
    const user = userEvent.setup();
    const handleClaim = vi.fn();

    render(
      <ItemCard
        item={sampleItem}
        currentUser={{ id: 'user-other', role: 'member' }}
        onClaim={handleClaim}
      />
    );

    expect(screen.getByText('Black Sony Headphones')).toBeInTheDocument();
    expect(screen.getByText('found')).toBeInTheDocument();
    expect(screen.getByText('open')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Claim This Item/i }));
    expect(handleClaim).toHaveBeenCalledWith(sampleItem);
  });

  test('displays Edit and Delete buttons for the item owner', () => {
    render(
      <ItemCard
        item={sampleItem}
        currentUser={{ id: 'user-owner', role: 'member' }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Claim This Item/i })).not.toBeInTheDocument();
  });
});
