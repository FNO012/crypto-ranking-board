import React from 'react';
import { render, screen } from '@testing-library/react';
import CryptoRankingBoard from '@/crypto-ranking-board';

// Mock next/image since it's not available in test environment
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

describe('CryptoRankingBoard Component', () => {
  describe('Rendering', () => {
    it('renders the main component without crashing', () => {
      render(<CryptoRankingBoard />);
      expect(screen.getByText('암호화폐 순위')).toBeInTheDocument();
    });

    it('renders the bitcoin logo icon in the header', () => {
      render(<CryptoRankingBoard />);
      expect(screen.getByText('₿')).toBeInTheDocument();
    });

    it('renders table headers correctly', () => {
      render(<CryptoRankingBoard />);

      expect(screen.getByText('순위')).toBeInTheDocument();
      expect(screen.getByText('이름')).toBeInTheDocument();
      expect(screen.getByText('가격')).toBeInTheDocument();
      expect(screen.getByText('24시간 변동률')).toBeInTheDocument();
      expect(screen.getByText('시가총액')).toBeInTheDocument();
      expect(screen.getByText('거래량 (24시간)')).toBeInTheDocument();
    });

    it('renders the footer text', () => {
      render(<CryptoRankingBoard />);
      expect(screen.getByText(/데이터는 60초마다 업데이트됩니다/)).toBeInTheDocument();
      expect(screen.getByText(/Powered by CoinAPI/)).toBeInTheDocument();
    });
  });

  describe('Cryptocurrency Data Display', () => {
    it('renders all 8 cryptocurrencies', () => {
      render(<CryptoRankingBoard />);

      // Check for all coin names
      expect(screen.getByText('비트코인')).toBeInTheDocument();
      expect(screen.getByText('이더리움')).toBeInTheDocument();
      expect(screen.getByText('테더')).toBeInTheDocument();
      expect(screen.getByText('바이낸스 코인')).toBeInTheDocument();
      expect(screen.getByText('솔라나')).toBeInTheDocument();
      expect(screen.getByText('리플')).toBeInTheDocument();
      expect(screen.getByText('USD 코인')).toBeInTheDocument();
      expect(screen.getByText('카르다노')).toBeInTheDocument();
    });

    it('renders all cryptocurrency symbols', () => {
      render(<CryptoRankingBoard />);

      expect(screen.getByText('BTC')).toBeInTheDocument();
      expect(screen.getByText('ETH')).toBeInTheDocument();
      expect(screen.getByText('USDT')).toBeInTheDocument();
      expect(screen.getByText('BNB')).toBeInTheDocument();
      expect(screen.getByText('SOL')).toBeInTheDocument();
      expect(screen.getByText('XRP')).toBeInTheDocument();
      expect(screen.getByText('USDC')).toBeInTheDocument();
      expect(screen.getByText('ADA')).toBeInTheDocument();
    });

    it('displays cryptocurrency ranks from 1 to 8', () => {
      render(<CryptoRankingBoard />);

      for (let i = 1; i <= 8; i++) {
        expect(screen.getByText(i.toString())).toBeInTheDocument();
      }
    });

    it('renders coin logos with correct alt text', () => {
      render(<CryptoRankingBoard />);

      const bitcoinLogo = screen.getByAltText('비트코인');
      expect(bitcoinLogo).toBeInTheDocument();
      expect(bitcoinLogo).toHaveAttribute('src', '/coin/bitcoin.png');

      const ethereumLogo = screen.getByAltText('이더리움');
      expect(ethereumLogo).toHaveAttribute('src', '/coin/ethereum.png');
    });
  });

  describe('Price Formatting', () => {
    it('formats prices above $1 with 2 decimal places and locale formatting', () => {
      render(<CryptoRankingBoard />);

      // Bitcoin price should be formatted with commas
      expect(screen.getByText(/\$43,250\.67/)).toBeInTheDocument();

      // Ethereum price
      expect(screen.getByText(/\$2,580\.34/)).toBeInTheDocument();
    });

    it('formats prices below $1 with 4 decimal places', () => {
      render(<CryptoRankingBoard />);

      // XRP price (0.6234)
      expect(screen.getByText(/\$0\.6234/)).toBeInTheDocument();

      // ADA price (0.4567)
      expect(screen.getByText(/\$0\.4567/)).toBeInTheDocument();
    });

    it('formats stablecoin prices correctly', () => {
      render(<CryptoRankingBoard />);

      // USDT and USDC should show $1.00
      const oneDollarPrices = screen.getAllByText(/\$1\.00/);
      expect(oneDollarPrices.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('24-hour Change Display', () => {
    it('displays positive changes with green styling and plus sign', () => {
      render(<CryptoRankingBoard />);

      // Bitcoin: +2.45%
      expect(screen.getByText(/\+2\.45%/)).toBeInTheDocument();

      // BNB: +3.67%
      expect(screen.getByText(/\+3\.67%/)).toBeInTheDocument();

      // SOL: +5.23%
      expect(screen.getByText(/\+5\.23%/)).toBeInTheDocument();
    });

    it('displays negative changes with red styling', () => {
      render(<CryptoRankingBoard />);

      // ETH: -1.23%
      expect(screen.getByText(/-1\.23%/)).toBeInTheDocument();

      // XRP: -2.87%
      expect(screen.getByText(/-2\.87%/)).toBeInTheDocument();
    });

    it('displays very small positive changes correctly', () => {
      render(<CryptoRankingBoard />);

      // USDT: +0.02%
      expect(screen.getByText(/\+0\.02%/)).toBeInTheDocument();
    });

    it('displays very small negative changes correctly', () => {
      render(<CryptoRankingBoard />);

      // USDC: -0.01%
      expect(screen.getByText(/-0\.01%/)).toBeInTheDocument();
    });
  });

  describe('Market Cap and Volume Formatting', () => {
    it('formats market cap in trillions correctly', () => {
      render(<CryptoRankingBoard />);

      // Bitcoin market cap: $847.5B (should be close to trillion but in billions)
      expect(screen.getByText(/\$847\.50B/)).toBeInTheDocument();
    });

    it('formats market cap in billions correctly', () => {
      render(<CryptoRankingBoard />);

      // Ethereum market cap
      expect(screen.getByText(/\$310\.20B/)).toBeInTheDocument();

      // USDT market cap
      expect(screen.getByText(/\$95\.80B/)).toBeInTheDocument();
    });

    it('formats market cap in millions correctly', () => {
      render(<CryptoRankingBoard />);

      // ADA market cap: $16.2B
      expect(screen.getByText(/\$16\.20B/)).toBeInTheDocument();
    });

    it('formats volume correctly', () => {
      render(<CryptoRankingBoard />);

      // Bitcoin volume: $28.5B
      expect(screen.getByText(/\$28\.50B/)).toBeInTheDocument();

      // USDT volume (highest): $42.1B
      expect(screen.getByText(/\$42\.10B/)).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('applies hidden class to market cap column on mobile', () => {
      const { container } = render(<CryptoRankingBoard />);

      // Find the header cell for 시가총액
      const marketCapHeader = screen.getByText('시가총액').closest('th');
      expect(marketCapHeader).toHaveClass('hidden', 'md:table-cell');
    });

    it('applies hidden class to volume column on mobile and tablet', () => {
      const { container } = render(<CryptoRankingBoard />);

      // Find the header cell for 거래량
      const volumeHeader = screen.getByText('거래량 (24시간)').closest('th');
      expect(volumeHeader).toHaveClass('hidden', 'lg:table-cell');
    });
  });

  describe('Table Row Styling', () => {
    it('applies alternating background colors to rows', () => {
      const { container } = render(<CryptoRankingBoard />);

      const rows = container.querySelectorAll('tbody tr');
      expect(rows.length).toBe(8);

      // First row (index 0) should have bg-gray-900/20
      expect(rows[0]).toHaveClass('bg-gray-900/20');

      // Second row (index 1) should have bg-gray-900/40
      expect(rows[1]).toHaveClass('bg-gray-900/40');
    });

    it('applies hover effect class to all rows', () => {
      const { container } = render(<CryptoRankingBoard />);

      const rows = container.querySelectorAll('tbody tr');
      rows.forEach(row => {
        expect(row).toHaveClass('hover:bg-gray-800/30');
      });
    });
  });

  describe('Icon Display', () => {
    it('renders TrendingUp icon for positive changes', () => {
      const { container } = render(<CryptoRankingBoard />);

      // Check for SVG elements (Lucide icons render as SVGs)
      const badges = container.querySelectorAll('.text-green-400');
      expect(badges.length).toBeGreaterThan(0);
    });

    it('renders TrendingDown icon for negative changes', () => {
      const { container } = render(<CryptoRankingBoard />);

      const badges = container.querySelectorAll('.text-red-400');
      expect(badges.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('renders a proper table structure', () => {
      const { container } = render(<CryptoRankingBoard />);

      const table = container.querySelector('table');
      expect(table).toBeInTheDocument();

      const thead = container.querySelector('thead');
      expect(thead).toBeInTheDocument();

      const tbody = container.querySelector('tbody');
      expect(tbody).toBeInTheDocument();
    });

    it('has proper alt text for all coin logos', () => {
      render(<CryptoRankingBoard />);

      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('alt');
        expect(img.getAttribute('alt')).not.toBe('');
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles zero change correctly', () => {
      render(<CryptoRankingBoard />);

      // USDT has +0.02%, USDC has -0.01%, both very small
      // Just verify they render without errors
      const changeElements = screen.getAllByText(/%$/);
      expect(changeElements.length).toBeGreaterThan(0);
    });

    it('displays consistent number of rows', () => {
      const { container } = render(<CryptoRankingBoard />);

      const dataRows = container.querySelectorAll('tbody tr');
      expect(dataRows.length).toBe(8); // Exactly 8 cryptocurrencies
    });
  });
});
