import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useIsMobile } from '@/hooks/use-mobile';

describe('useIsMobile Hook', () => {
  const MOBILE_BREAKPOINT = 768;

  // Store original matchMedia
  const originalMatchMedia = window.matchMedia;

  // Helper to mock matchMedia
  const mockMatchMedia = (matches: boolean) => {
    const listeners: ((event: MediaQueryListEvent) => void)[] = [];

    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(), // Deprecated but still supported
      removeListener: jest.fn(), // Deprecated but still supported
      addEventListener: jest.fn((event: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.push(listener);
      }),
      removeEventListener: jest.fn((event: string, listener: (event: MediaQueryListEvent) => void) => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }),
      dispatchEvent: jest.fn(),
      // Helper to trigger change event
      triggerChange: (newMatches: boolean) => {
        listeners.forEach(listener => {
          listener({ matches: newMatches } as MediaQueryListEvent);
        });
      },
    }));

    return window.matchMedia('') as any;
  };

  // Helper to mock window.innerWidth
  const mockInnerWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
  };

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  describe('Initial State', () => {
    it('returns false for desktop width (>= 768px)', () => {
      mockInnerWidth(1024);
      mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);
    });

    it('returns true for mobile width (< 768px)', () => {
      mockInnerWidth(375);
      mockMatchMedia(true);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);
    });

    it('returns false for exactly 768px (boundary)', () => {
      mockInnerWidth(768);
      mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);
    });

    it('returns true for 767px (just below boundary)', () => {
      mockInnerWidth(767);
      mockMatchMedia(true);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);
    });
  });

  describe('Window Resize Behavior', () => {
    it('updates when window is resized from desktop to mobile', () => {
      mockInnerWidth(1024);
      const mql = mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);

      // Simulate resize to mobile
      act(() => {
        mockInnerWidth(375);
        mql.triggerChange(true);
      });

      expect(result.current).toBe(true);
    });

    it('updates when window is resized from mobile to desktop', () => {
      mockInnerWidth(375);
      const mql = mockMatchMedia(true);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);

      // Simulate resize to desktop
      act(() => {
        mockInnerWidth(1024);
        mql.triggerChange(false);
      });

      expect(result.current).toBe(false);
    });

    it('updates when crossing the exact breakpoint (767 -> 768)', () => {
      mockInnerWidth(767);
      const mql = mockMatchMedia(true);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);

      // Cross boundary
      act(() => {
        mockInnerWidth(768);
        mql.triggerChange(false);
      });

      expect(result.current).toBe(false);
    });
  });

  describe('Multiple Resize Events', () => {
    it('handles multiple resize events correctly', () => {
      mockInnerWidth(1024);
      const mql = mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);

      // Resize to mobile
      act(() => {
        mockInnerWidth(375);
        mql.triggerChange(true);
      });
      expect(result.current).toBe(true);

      // Resize to tablet
      act(() => {
        mockInnerWidth(768);
        mql.triggerChange(false);
      });
      expect(result.current).toBe(false);

      // Resize back to mobile
      act(() => {
        mockInnerWidth(320);
        mql.triggerChange(true);
      });
      expect(result.current).toBe(true);

      // Resize to large desktop
      act(() => {
        mockInnerWidth(1920);
        mql.triggerChange(false);
      });
      expect(result.current).toBe(false);
    });
  });

  describe('Common Device Widths', () => {
    const testCases = [
      { width: 320, expectedMobile: true, device: 'iPhone SE' },
      { width: 375, expectedMobile: true, device: 'iPhone X/11/12' },
      { width: 414, expectedMobile: true, device: 'iPhone Plus' },
      { width: 768, expectedMobile: false, device: 'iPad Portrait' },
      { width: 1024, expectedMobile: false, device: 'iPad Landscape' },
      { width: 1280, expectedMobile: false, device: 'Desktop HD' },
      { width: 1920, expectedMobile: false, device: 'Desktop Full HD' },
    ];

    testCases.forEach(({ width, expectedMobile, device }) => {
      it(`returns ${expectedMobile} for ${device} (${width}px)`, () => {
        mockInnerWidth(width);
        mockMatchMedia(width < MOBILE_BREAKPOINT);

        const { result } = renderHook(() => useIsMobile());

        expect(result.current).toBe(expectedMobile);
      });
    });
  });

  describe('Cleanup', () => {
    it('does not throw error when unmounting', () => {
      mockInnerWidth(1024);
      mockMatchMedia(false);

      const { unmount } = renderHook(() => useIsMobile());

      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('handles very small widths (< 320px)', () => {
      mockInnerWidth(240);
      mockMatchMedia(true);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);
    });

    it('handles very large widths (> 2000px)', () => {
      mockInnerWidth(3840);
      mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);
    });

    it('handles rapid resize events', () => {
      mockInnerWidth(1024);
      const mql = mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      // Simulate rapid resizing
      act(() => {
        for (let i = 0; i < 10; i++) {
          mockInnerWidth(i % 2 === 0 ? 375 : 1024);
          mql.triggerChange(i % 2 === 0);
        }
      });

      // Final state should be desktop (i=9, which is odd -> 1024)
      expect(result.current).toBe(false);
    });
  });

  describe('MediaQuery Construction', () => {
    it('uses the correct breakpoint value', () => {
      mockInnerWidth(1024);
      mockMatchMedia(false);

      const { result } = renderHook(() => useIsMobile());

      // At 1024px, should not be mobile (breakpoint is 768)
      expect(result.current).toBe(false);
    });
  });
});
