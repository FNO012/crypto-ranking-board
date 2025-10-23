import React from 'react';
import { render, screen } from '@testing-library/react';
import { Badge, badgeVariants } from '@/components/ui/badge';

describe('Badge Component', () => {
  describe('Rendering', () => {
    it('renders a badge element', () => {
      render(<Badge>Test Badge</Badge>);

      expect(screen.getByText('Test Badge')).toBeInTheDocument();
    });

    it('renders as a div element', () => {
      const { container } = render(<Badge>Badge</Badge>);

      const badge = container.querySelector('div');
      expect(badge).toBeInTheDocument();
    });

    it('renders children correctly', () => {
      render(<Badge>Badge Content</Badge>);

      expect(screen.getByText('Badge Content')).toBeInTheDocument();
    });

    it('renders with custom className', () => {
      render(<Badge className="custom-badge">Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('custom-badge');
    });
  });

  describe('Variants', () => {
    it('renders default variant', () => {
      render(<Badge variant="default">Default</Badge>);

      const badge = screen.getByText('Default');
      expect(badge).toHaveClass('bg-primary');
      expect(badge).toHaveClass('border-transparent');
    });

    it('renders secondary variant', () => {
      render(<Badge variant="secondary">Secondary</Badge>);

      const badge = screen.getByText('Secondary');
      expect(badge).toHaveClass('bg-secondary');
    });

    it('renders destructive variant', () => {
      render(<Badge variant="destructive">Error</Badge>);

      const badge = screen.getByText('Error');
      expect(badge).toHaveClass('bg-destructive');
    });

    it('renders outline variant', () => {
      render(<Badge variant="outline">Outline</Badge>);

      const badge = screen.getByText('Outline');
      expect(badge).toHaveClass('text-foreground');
    });

    it('applies default variant when none specified', () => {
      render(<Badge>No Variant</Badge>);

      const badge = screen.getByText('No Variant');
      expect(badge).toHaveClass('bg-primary');
    });
  });

  describe('Base Styles', () => {
    it('applies base inline-flex class', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('inline-flex');
    });

    it('applies rounded-full class', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('rounded-full');
    });

    it('applies border class', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('border');
    });

    it('applies padding classes', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('px-2.5');
      expect(badge).toHaveClass('py-0.5');
    });

    it('applies text size class', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('text-xs');
    });

    it('applies font-semibold class', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('font-semibold');
    });
  });

  describe('Focus State', () => {
    it('applies focus ring styles', () => {
      render(<Badge>Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('focus:outline-none');
      expect(badge).toHaveClass('focus:ring-2');
      expect(badge).toHaveClass('focus:ring-ring');
      expect(badge).toHaveClass('focus:ring-offset-2');
    });
  });

  describe('HTML Attributes', () => {
    it('accepts aria-label', () => {
      render(<Badge aria-label="Status badge">Active</Badge>);

      const badge = screen.getByLabelText('Status badge');
      expect(badge).toBeInTheDocument();
    });

    it('accepts data attributes', () => {
      render(<Badge data-testid="custom-badge">Badge</Badge>);

      const badge = screen.getByTestId('custom-badge');
      expect(badge).toBeInTheDocument();
    });

    it('accepts id attribute', () => {
      render(<Badge id="my-badge">Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveAttribute('id', 'my-badge');
    });

    it('accepts onClick handler', () => {
      const handleClick = jest.fn();
      render(<Badge onClick={handleClick}>Clickable</Badge>);

      const badge = screen.getByText('Clickable');
      badge.click();

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Badge Variants Function', () => {
    it('generates correct classes for default variant', () => {
      const classes = badgeVariants({ variant: 'default' });
      expect(classes).toContain('bg-primary');
    });

    it('generates correct classes for secondary variant', () => {
      const classes = badgeVariants({ variant: 'secondary' });
      expect(classes).toContain('bg-secondary');
    });

    it('generates correct classes for destructive variant', () => {
      const classes = badgeVariants({ variant: 'destructive' });
      expect(classes).toContain('bg-destructive');
    });

    it('generates correct classes for outline variant', () => {
      const classes = badgeVariants({ variant: 'outline' });
      expect(classes).toContain('text-foreground');
    });

    it('uses default variant when none specified', () => {
      const classes = badgeVariants();
      expect(classes).toContain('bg-primary');
    });
  });

  describe('Content Types', () => {
    it('renders text content', () => {
      render(<Badge>Text Badge</Badge>);

      expect(screen.getByText('Text Badge')).toBeInTheDocument();
    });

    it('renders numeric content', () => {
      render(<Badge>42</Badge>);

      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('renders with icon and text', () => {
      render(
        <Badge>
          <svg data-testid="badge-icon" />
          <span>With Icon</span>
        </Badge>
      );

      expect(screen.getByTestId('badge-icon')).toBeInTheDocument();
      expect(screen.getByText('With Icon')).toBeInTheDocument();
    });

    it('renders empty badge', () => {
      const { container } = render(<Badge />);

      const badge = container.querySelector('div');
      expect(badge).toBeInTheDocument();
    });
  });

  describe('Custom Styling', () => {
    it('merges custom className with variant classes', () => {
      render(<Badge className="my-custom-class" variant="secondary">Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('my-custom-class');
      expect(badge).toHaveClass('bg-secondary');
    });

    it('allows overriding base classes with custom className', () => {
      render(<Badge className="text-lg">Large Text</Badge>);

      const badge = screen.getByText('Large Text');
      expect(badge).toHaveClass('text-lg');
    });

    it('maintains base styles when custom className added', () => {
      render(<Badge className="custom-color">Badge</Badge>);

      const badge = screen.getByText('Badge');
      expect(badge).toHaveClass('custom-color');
      expect(badge).toHaveClass('rounded-full');
      expect(badge).toHaveClass('border');
    });
  });

  describe('All Variants Rendering', () => {
    const variants = ['default', 'secondary', 'destructive', 'outline'] as const;

    variants.forEach(variant => {
      it(`renders ${variant} variant correctly`, () => {
        render(<Badge variant={variant}>{variant}</Badge>);

        const badge = screen.getByText(variant);
        expect(badge).toBeInTheDocument();
      });
    });
  });

  describe('Real-world Use Cases', () => {
    it('renders status badge', () => {
      render(<Badge variant="default">Active</Badge>);

      const badge = screen.getByText('Active');
      expect(badge).toBeInTheDocument();
    });

    it('renders error badge', () => {
      render(<Badge variant="destructive">Error</Badge>);

      const badge = screen.getByText('Error');
      expect(badge).toHaveClass('bg-destructive');
    });

    it('renders count badge', () => {
      render(<Badge variant="secondary">99+</Badge>);

      expect(screen.getByText('99+')).toBeInTheDocument();
    });

    it('renders category badge', () => {
      render(<Badge variant="outline">Category</Badge>);

      expect(screen.getByText('Category')).toBeInTheDocument();
    });
  });

  describe('Crypto Dashboard Use Case', () => {
    it('renders positive change badge (crypto example)', () => {
      render(
        <Badge className="bg-green-900/30 text-green-400">
          +2.45%
        </Badge>
      );

      const badge = screen.getByText('+2.45%');
      expect(badge).toHaveClass('bg-green-900/30');
      expect(badge).toHaveClass('text-green-400');
    });

    it('renders negative change badge (crypto example)', () => {
      render(
        <Badge className="bg-red-900/30 text-red-400">
          -1.23%
        </Badge>
      );

      const badge = screen.getByText('-1.23%');
      expect(badge).toHaveClass('bg-red-900/30');
      expect(badge).toHaveClass('text-red-400');
    });
  });

  describe('Edge Cases', () => {
    it('handles very long text', () => {
      const longText = 'This is a very long badge text that might overflow';
      render(<Badge>{longText}</Badge>);

      expect(screen.getByText(longText)).toBeInTheDocument();
    });

    it('handles special characters', () => {
      render(<Badge>!@#$%^&*()</Badge>);

      expect(screen.getByText('!@#$%^&*()')).toBeInTheDocument();
    });

    it('handles multiple badges', () => {
      render(
        <>
          <Badge>Badge 1</Badge>
          <Badge>Badge 2</Badge>
          <Badge>Badge 3</Badge>
        </>
      );

      expect(screen.getByText('Badge 1')).toBeInTheDocument();
      expect(screen.getByText('Badge 2')).toBeInTheDocument();
      expect(screen.getByText('Badge 3')).toBeInTheDocument();
    });
  });
});
