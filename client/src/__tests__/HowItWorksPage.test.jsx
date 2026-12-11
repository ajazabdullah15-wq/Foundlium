import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { HowItWorksPage } from '../pages/HowItWorksPage';

describe('HowItWorksPage', () => {
  test('renders the four recovery steps and safety tips', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <HowItWorksPage />
      </MemoryRouter>
    );

    expect(screen.getByText('How Foundlium Works')).toBeInTheDocument();
    expect(screen.getByText('Report a Lost or Found Item')).toBeInTheDocument();
    expect(screen.getByText('Verify Ownership with a Claim')).toBeInTheDocument();
    expect(screen.getByText('Safety Tips for Returning Belongings')).toBeInTheDocument();
  });
});
