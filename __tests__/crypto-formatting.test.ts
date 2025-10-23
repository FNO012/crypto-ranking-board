/**
 * Tests for number formatting functions used in crypto-ranking-board
 * These are inline functions, so we test them through the component rendering
 * However, we'll create standalone implementations for isolated testing
 */

// These functions are copies from crypto-ranking-board.tsx for isolated testing
function formatNumber(num: number): string {
  if (num >= 1e12) {
    return `$${(num / 1e12).toFixed(2)}T`;
  }
  if (num >= 1e9) {
    return `$${(num / 1e9).toFixed(2)}B`;
  }
  if (num >= 1e6) {
    return `$${(num / 1e6).toFixed(2)}M`;
  }
  if (num >= 1e3) {
    return `$${(num / 1e3).toFixed(2)}K`;
  }
  return `$${num.toFixed(2)}`;
}

function formatPrice(price: number): string {
  if (price >= 1) {
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${price.toFixed(4)}`;
}

describe('Crypto Formatting Utilities', () => {
  describe('formatNumber', () => {
    describe('Trillions', () => {
      it('formats trillions correctly', () => {
        expect(formatNumber(1000000000000)).toBe('$1.00T');
        expect(formatNumber(1234567890123)).toBe('$1.23T');
        expect(formatNumber(5500000000000)).toBe('$5.50T');
      });

      it('formats large trillions with proper rounding', () => {
        expect(formatNumber(9876543210987)).toBe('$9.88T');
        expect(formatNumber(12345678901234)).toBe('$12.35T');
      });
    });

    describe('Billions', () => {
      it('formats billions correctly', () => {
        expect(formatNumber(1000000000)).toBe('$1.00B');
        expect(formatNumber(847500000000)).toBe('$847.50B');
        expect(formatNumber(310200000000)).toBe('$310.20B');
      });

      it('formats small billions', () => {
        expect(formatNumber(1500000000)).toBe('$1.50B');
        expect(formatNumber(999999999)).toBe('$1000.00M'); // Just below 1B
      });

      it('formats medium billions', () => {
        expect(formatNumber(50000000000)).toBe('$50.00B');
        expect(formatNumber(95800000000)).toBe('$95.80B');
      });
    });

    describe('Millions', () => {
      it('formats millions correctly', () => {
        expect(formatNumber(1000000)).toBe('$1.00M');
        expect(formatNumber(28500000)).toBe('$28.50M');
        expect(formatNumber(500000000)).toBe('$500.00M');
      });

      it('formats small millions', () => {
        expect(formatNumber(1500000)).toBe('$1.50M');
        expect(formatNumber(2300000)).toBe('$2.30M');
      });

      it('rounds properly for millions', () => {
        expect(formatNumber(1234567)).toBe('$1.23M');
        expect(formatNumber(9876543)).toBe('$9.88M');
      });
    });

    describe('Thousands', () => {
      it('formats thousands correctly', () => {
        expect(formatNumber(1000)).toBe('$1.00K');
        expect(formatNumber(5500)).toBe('$5.50K');
        expect(formatNumber(999000)).toBe('$999.00K');
      });

      it('formats small thousands', () => {
        expect(formatNumber(1234)).toBe('$1.23K');
        expect(formatNumber(9876)).toBe('$9.88K');
      });
    });

    describe('Small Numbers', () => {
      it('formats numbers under 1000 with 2 decimals', () => {
        expect(formatNumber(0)).toBe('$0.00');
        expect(formatNumber(1)).toBe('$1.00');
        expect(formatNumber(999)).toBe('$999.00');
      });

      it('formats decimal numbers under 1000', () => {
        expect(formatNumber(0.5)).toBe('$0.50');
        expect(formatNumber(123.45)).toBe('$123.45');
        expect(formatNumber(999.99)).toBe('$999.99');
      });
    });

    describe('Edge Cases', () => {
      it('handles zero', () => {
        expect(formatNumber(0)).toBe('$0.00');
      });

      it('handles very small positive numbers', () => {
        expect(formatNumber(0.01)).toBe('$0.01');
        expect(formatNumber(0.001)).toBe('$0.00');
      });

      it('handles boundary values', () => {
        expect(formatNumber(999.99)).toBe('$999.99');
        expect(formatNumber(1000)).toBe('$1.00K');
        expect(formatNumber(999999)).toBe('$1000.00K'); // Becomes 1000K
        expect(formatNumber(1000000)).toBe('$1.00M');
        expect(formatNumber(999999999)).toBe('$1000.00M'); // Becomes 1000M
        expect(formatNumber(1000000000)).toBe('$1.00B');
      });

      it('handles very large numbers', () => {
        expect(formatNumber(999999999999999)).toBe('$1000.00T');
      });
    });
  });

  describe('formatPrice', () => {
    describe('Prices >= $1', () => {
      it('formats prices above $1 with 2 decimals and thousand separators', () => {
        expect(formatPrice(1)).toBe('$1.00');
        expect(formatPrice(43250.67)).toBe('$43,250.67');
        expect(formatPrice(2580.34)).toBe('$2,580.34');
      });

      it('formats large prices with commas', () => {
        expect(formatPrice(1234567.89)).toBe('$1,234,567.89');
        expect(formatPrice(100000)).toBe('$100,000.00');
      });

      it('pads with zeros for whole numbers', () => {
        expect(formatPrice(100)).toBe('$100.00');
        expect(formatPrice(1000)).toBe('$1,000.00');
      });

      it('handles prices just above $1', () => {
        expect(formatPrice(1.01)).toBe('$1.01');
        expect(formatPrice(1.99)).toBe('$1.99');
      });
    });

    describe('Prices < $1', () => {
      it('formats prices below $1 with 4 decimals', () => {
        expect(formatPrice(0.6234)).toBe('$0.6234');
        expect(formatPrice(0.4567)).toBe('$0.4567');
        expect(formatPrice(0.9999)).toBe('$0.9999');
      });

      it('formats very small prices', () => {
        expect(formatPrice(0.0001)).toBe('$0.0001');
        expect(formatPrice(0.0123)).toBe('$0.0123');
      });

      it('handles prices close to $1', () => {
        expect(formatPrice(0.99)).toBe('$0.9900');
        expect(formatPrice(0.9999)).toBe('$0.9999');
      });
    });

    describe('Edge Cases', () => {
      it('handles exactly $1', () => {
        expect(formatPrice(1)).toBe('$1.00');
        expect(formatPrice(1.0)).toBe('$1.00');
      });

      it('handles zero', () => {
        expect(formatPrice(0)).toBe('$0.0000');
      });

      it('handles very small fractions', () => {
        expect(formatPrice(0.00001)).toBe('$0.0000');
        expect(formatPrice(0.000099)).toBe('$0.0001'); // Rounds up
      });

      it('handles prices with many decimal places', () => {
        expect(formatPrice(0.123456789)).toBe('$0.1235'); // Rounds to 4 decimals
        expect(formatPrice(1234.567890)).toBe('$1,234.57'); // Rounds to 2 decimals
      });

      it('handles boundary at $1', () => {
        expect(formatPrice(0.9999)).toBe('$0.9999');
        expect(formatPrice(1.0)).toBe('$1.00');
        expect(formatPrice(1.0001)).toBe('$1.00');
      });
    });

    describe('Real Cryptocurrency Examples', () => {
      it('formats Bitcoin-like prices', () => {
        expect(formatPrice(43250.67)).toBe('$43,250.67');
        expect(formatPrice(50000)).toBe('$50,000.00');
      });

      it('formats Ethereum-like prices', () => {
        expect(formatPrice(2580.34)).toBe('$2,580.34');
        expect(formatPrice(3000)).toBe('$3,000.00');
      });

      it('formats stablecoin prices', () => {
        expect(formatPrice(1.0)).toBe('$1.00');
        expect(formatPrice(0.9999)).toBe('$0.9999');
      });

      it('formats altcoin prices', () => {
        expect(formatPrice(315.78)).toBe('$315.78'); // BNB
        expect(formatPrice(98.45)).toBe('$98.45'); // SOL
        expect(formatPrice(0.6234)).toBe('$0.6234'); // XRP
        expect(formatPrice(0.4567)).toBe('$0.4567'); // ADA
      });
    });
  });

  describe('Integration Tests', () => {
    it('handles typical crypto market data', () => {
      const bitcoinMarketCap = 847500000000;
      const bitcoinVolume = 28500000000;
      const bitcoinPrice = 43250.67;

      expect(formatNumber(bitcoinMarketCap)).toBe('$847.50B');
      expect(formatNumber(bitcoinVolume)).toBe('$28.50B');
      expect(formatPrice(bitcoinPrice)).toBe('$43,250.67');
    });

    it('handles stablecoin data', () => {
      const tetherMarketCap = 95800000000;
      const tetherVolume = 42100000000;
      const tetherPrice = 1.0;

      expect(formatNumber(tetherMarketCap)).toBe('$95.80B');
      expect(formatNumber(tetherVolume)).toBe('$42.10B');
      expect(formatPrice(tetherPrice)).toBe('$1.00');
    });

    it('handles low-cap altcoin data', () => {
      const adaMarketCap = 16200000000;
      const adaVolume = 890000000;
      const adaPrice = 0.4567;

      expect(formatNumber(adaMarketCap)).toBe('$16.20B');
      expect(formatNumber(adaVolume)).toBe('$890.00M');
      expect(formatPrice(adaPrice)).toBe('$0.4567');
    });
  });
});
