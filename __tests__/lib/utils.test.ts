import { cn } from '@/lib/utils';

describe('Utils Library', () => {
  describe('cn function', () => {
    it('merges class names correctly', () => {
      expect(cn('px-2', 'py-1')).toBe('px-2 py-1');
    });

    it('handles conditional class names', () => {
      expect(cn('base', true && 'conditional')).toBe('base conditional');
      expect(cn('base', false && 'conditional')).toBe('base');
    });

    it('merges conflicting Tailwind classes correctly', () => {
      // tailwind-merge should keep the last class when there's a conflict
      expect(cn('px-2', 'px-4')).toBe('px-4');
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('handles array of classes', () => {
      expect(cn(['px-2', 'py-1'])).toBe('px-2 py-1');
    });

    it('handles object with conditional classes', () => {
      expect(cn({ 'px-2': true, 'py-1': false })).toBe('px-2');
    });

    it('handles mixed input types', () => {
      expect(cn('base', ['px-2', 'py-1'], { 'mt-2': true })).toBe('base px-2 py-1 mt-2');
    });

    it('handles undefined and null values', () => {
      expect(cn('base', undefined, null, 'other')).toBe('base other');
    });

    it('handles empty strings', () => {
      expect(cn('', 'px-2', '')).toBe('px-2');
    });

    it('removes duplicate classes', () => {
      expect(cn('px-2', 'px-2')).toBe('px-2');
    });

    it('handles complex Tailwind class merging', () => {
      // When multiple classes affect the same property, last one wins
      expect(cn('bg-red-500', 'bg-blue-500', 'bg-green-500')).toBe('bg-green-500');
    });

    it('preserves classes that do not conflict', () => {
      expect(cn('px-2', 'py-4', 'text-center', 'font-bold')).toBe(
        'px-2 py-4 text-center font-bold'
      );
    });

    it('handles responsive classes', () => {
      expect(cn('hidden', 'md:block', 'lg:flex')).toBe('hidden md:block lg:flex');
    });

    it('handles hover and focus states', () => {
      expect(cn('bg-blue-500', 'hover:bg-blue-600', 'focus:ring-2')).toBe(
        'bg-blue-500 hover:bg-blue-600 focus:ring-2'
      );
    });

    it('handles dark mode classes', () => {
      expect(cn('bg-white', 'dark:bg-gray-900')).toBe('bg-white dark:bg-gray-900');
    });

    it('returns empty string when no arguments provided', () => {
      expect(cn()).toBe('');
    });

    it('handles complex real-world usage from components', () => {
      const variant = 'primary';
      const size = 'lg';
      const disabled = false;

      const result = cn(
        'inline-flex items-center justify-center',
        variant === 'primary' && 'bg-blue-500 text-white',
        variant === 'secondary' && 'bg-gray-500 text-white',
        size === 'sm' && 'px-2 py-1 text-sm',
        size === 'lg' && 'px-4 py-2 text-lg',
        disabled && 'opacity-50 cursor-not-allowed'
      );

      expect(result).toBe(
        'inline-flex items-center justify-center bg-blue-500 text-white px-4 py-2 text-lg'
      );
    });
  });
});
