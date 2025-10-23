import React from 'react';
import { render } from '@testing-library/react';
import Page from '@/app/page';

// Mock the crypto-ranking-board component
jest.mock('@/crypto-ranking-board', () => {
  return function MockCryptoRankingBoard() {
    return <div data-testid="crypto-ranking-board">Mocked Crypto Ranking Board</div>;
  };
});

describe('Page Component', () => {
  it('renders without crashing', () => {
    render(<Page />);
  });

  it('renders the CryptoRankingBoard component', () => {
    const { getByTestId } = render(<Page />);

    expect(getByTestId('crypto-ranking-board')).toBeInTheDocument();
  });
});
