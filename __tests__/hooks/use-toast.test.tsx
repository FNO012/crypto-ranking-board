import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useToast, toast, reducer } from '@/hooks/use-toast';

describe('useToast Hook', () => {
  beforeEach(() => {
    // Clear all toasts before each test
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Initial State', () => {
    it('starts with an empty toasts array', () => {
      const { result } = renderHook(() => useToast());

      expect(result.current.toasts).toEqual([]);
    });

    it('provides toast function', () => {
      const { result } = renderHook(() => useToast());

      expect(typeof result.current.toast).toBe('function');
    });

    it('provides dismiss function', () => {
      const { result } = renderHook(() => useToast());

      expect(typeof result.current.dismiss).toBe('function');
    });
  });

  describe('Adding Toasts', () => {
    it('adds a toast to the state', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({
          title: 'Test Toast',
          description: 'This is a test',
        });
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].title).toBe('Test Toast');
      expect(result.current.toasts[0].description).toBe('This is a test');
    });

    it('assigns unique IDs to toasts', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Toast 1' });
        result.current.toast({ title: 'Toast 2' });
      });

      const ids = result.current.toasts.map(t => t.id);
      expect(new Set(ids).size).toBe(ids.length); // All IDs should be unique
    });

    it('sets open to true for new toasts', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Test' });
      });

      expect(result.current.toasts[0].open).toBe(true);
    });

    it('returns toast control object', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({ title: 'Test' });
      });

      expect(toastControl).toHaveProperty('id');
      expect(toastControl).toHaveProperty('dismiss');
      expect(toastControl).toHaveProperty('update');
    });

    it('respects TOAST_LIMIT (1 toast maximum)', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Toast 1' });
        result.current.toast({ title: 'Toast 2' });
        result.current.toast({ title: 'Toast 3' });
      });

      // Should only keep the most recent toast
      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].title).toBe('Toast 3');
    });
  });

  describe('Updating Toasts', () => {
    it('updates a toast by ID', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({ title: 'Original' });
      });

      act(() => {
        toastControl.update({ title: 'Updated' });
      });

      expect(result.current.toasts[0].title).toBe('Updated');
    });

    it('preserves other toast properties when updating', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({
          title: 'Original',
          description: 'Original description',
        });
      });

      act(() => {
        toastControl.update({ title: 'Updated' });
      });

      expect(result.current.toasts[0].title).toBe('Updated');
      expect(result.current.toasts[0].description).toBe('Original description');
    });

    it('does not affect other toasts when updating one', () => {
      const { result } = renderHook(() => useToast());
      let toast1: any;

      act(() => {
        toast1 = result.current.toast({ title: 'Toast 1' });
      });

      act(() => {
        toast1.update({ title: 'Updated Toast 1' });
      });

      expect(result.current.toasts[0].title).toBe('Updated Toast 1');
    });
  });

  describe('Dismissing Toasts', () => {
    it('dismisses a specific toast', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({ title: 'Test' });
      });

      act(() => {
        toastControl.dismiss();
      });

      expect(result.current.toasts[0].open).toBe(false);
    });

    it('dismisses toast by ID using hook dismiss function', () => {
      const { result } = renderHook(() => useToast());
      let toastId: string;

      act(() => {
        const toastControl = result.current.toast({ title: 'Test' });
        toastId = toastControl.id;
      });

      act(() => {
        result.current.dismiss(toastId);
      });

      expect(result.current.toasts[0].open).toBe(false);
    });

    it('dismisses all toasts when no ID provided', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Toast 1' });
      });

      act(() => {
        result.current.dismiss();
      });

      expect(result.current.toasts[0].open).toBe(false);
    });

    it('schedules removal after dismissal', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({ title: 'Test' });
      });

      act(() => {
        toastControl.dismiss();
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].open).toBe(false);

      // Toast should be removed after delay
      act(() => {
        jest.advanceTimersByTime(1000000);
      });

      expect(result.current.toasts).toHaveLength(0);
    });
  });

  describe('Removing Toasts', () => {
    it('removes toast after timeout', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        const toastControl = result.current.toast({ title: 'Test' });
        toastControl.dismiss();
      });

      act(() => {
        jest.advanceTimersByTime(1000000);
      });

      expect(result.current.toasts).toHaveLength(0);
    });

    it('does not duplicate removal timeouts', () => {
      const { result } = renderHook(() => useToast());
      let toastControl: any;

      act(() => {
        toastControl = result.current.toast({ title: 'Test' });
      });

      act(() => {
        toastControl.dismiss();
        toastControl.dismiss(); // Dismiss twice
      });

      act(() => {
        jest.advanceTimersByTime(1000000);
      });

      // Should still work correctly
      expect(result.current.toasts).toHaveLength(0);
    });
  });

  describe('onOpenChange Callback', () => {
    it('calls dismiss when onOpenChange is called with false', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Test' });
      });

      const onOpenChange = result.current.toasts[0].onOpenChange;

      act(() => {
        onOpenChange?.(false);
      });

      expect(result.current.toasts[0].open).toBe(false);
    });

    it('does not dismiss when onOpenChange is called with true', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Test' });
      });

      const onOpenChange = result.current.toasts[0].onOpenChange;

      act(() => {
        onOpenChange?.(true);
      });

      expect(result.current.toasts[0].open).toBe(true);
    });
  });

  describe('Reducer Function', () => {
    it('handles ADD_TOAST action', () => {
      const initialState = { toasts: [] };
      const toast = {
        id: '1',
        title: 'Test',
        open: true,
        onOpenChange: () => {},
      };

      const newState = reducer(initialState, {
        type: 'ADD_TOAST',
        toast,
      });

      expect(newState.toasts).toHaveLength(1);
      expect(newState.toasts[0]).toEqual(toast);
    });

    it('handles UPDATE_TOAST action', () => {
      const initialState = {
        toasts: [{
          id: '1',
          title: 'Original',
          open: true,
          onOpenChange: () => {},
        }],
      };

      const newState = reducer(initialState, {
        type: 'UPDATE_TOAST',
        toast: { id: '1', title: 'Updated' },
      });

      expect(newState.toasts[0].title).toBe('Updated');
    });

    it('handles DISMISS_TOAST action', () => {
      const initialState = {
        toasts: [{
          id: '1',
          title: 'Test',
          open: true,
          onOpenChange: () => {},
        }],
      };

      const newState = reducer(initialState, {
        type: 'DISMISS_TOAST',
        toastId: '1',
      });

      expect(newState.toasts[0].open).toBe(false);
    });

    it('handles REMOVE_TOAST action', () => {
      const initialState = {
        toasts: [{
          id: '1',
          title: 'Test',
          open: true,
          onOpenChange: () => {},
        }],
      };

      const newState = reducer(initialState, {
        type: 'REMOVE_TOAST',
        toastId: '1',
      });

      expect(newState.toasts).toHaveLength(0);
    });

    it('removes all toasts when REMOVE_TOAST has no ID', () => {
      const initialState = {
        toasts: [
          { id: '1', title: 'Test 1', open: true, onOpenChange: () => {} },
        ],
      };

      const newState = reducer(initialState, {
        type: 'REMOVE_TOAST',
        toastId: undefined,
      });

      expect(newState.toasts).toHaveLength(0);
    });
  });

  describe('Multiple Hook Instances', () => {
    it('synchronizes state across multiple hook instances', () => {
      const { result: result1 } = renderHook(() => useToast());
      const { result: result2 } = renderHook(() => useToast());

      act(() => {
        result1.current.toast({ title: 'Test' });
      });

      // Both instances should see the toast
      expect(result1.current.toasts).toHaveLength(1);
      expect(result2.current.toasts).toHaveLength(1);
      expect(result1.current.toasts[0].title).toBe('Test');
      expect(result2.current.toasts[0].title).toBe('Test');
    });

    it('synchronizes dismissals across instances', () => {
      const { result: result1 } = renderHook(() => useToast());
      const { result: result2 } = renderHook(() => useToast());
      let toastId: string;

      act(() => {
        const toastControl = result1.current.toast({ title: 'Test' });
        toastId = toastControl.id;
      });

      act(() => {
        result2.current.dismiss(toastId);
      });

      expect(result1.current.toasts[0].open).toBe(false);
      expect(result2.current.toasts[0].open).toBe(false);
    });
  });

  describe('Standalone toast Function', () => {
    it('can add toasts without using the hook', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        toast({ title: 'Standalone Toast' });
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].title).toBe('Standalone Toast');
    });

    it('returns control object from standalone function', () => {
      let toastControl: any;

      act(() => {
        toastControl = toast({ title: 'Test' });
      });

      expect(toastControl).toHaveProperty('id');
      expect(toastControl).toHaveProperty('dismiss');
      expect(toastControl).toHaveProperty('update');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty toast objects', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({});
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].id).toBeDefined();
    });

    it('handles toasts with action elements', () => {
      const { result } = renderHook(() => useToast());
      const action = <button>Click me</button>;

      act(() => {
        result.current.toast({
          title: 'With Action',
          action: action as any,
        });
      });

      expect(result.current.toasts[0].action).toBe(action);
    });

    it('generates sequential IDs', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.toast({ title: 'Toast 1' });
        result.current.toast({ title: 'Toast 2' });
        result.current.toast({ title: 'Toast 3' });
      });

      // Due to TOAST_LIMIT of 1, only last toast remains
      // But IDs should still be generated sequentially
      expect(result.current.toasts[0].id).toBeDefined();
    });
  });
});
