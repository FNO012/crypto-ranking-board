import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';

describe('Card Components', () => {
  describe('Card', () => {
    it('renders a card element', () => {
      const { container } = render(<Card>Card Content</Card>);

      const card = container.querySelector('div');
      expect(card).toBeInTheDocument();
    });

    it('renders children correctly', () => {
      render(<Card>Test Content</Card>);

      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<Card>Card</Card>);

      const card = container.querySelector('div');
      expect(card).toHaveClass('rounded-lg');
      expect(card).toHaveClass('border');
      expect(card).toHaveClass('bg-card');
      expect(card).toHaveClass('shadow-sm');
    });

    it('accepts custom className', () => {
      render(<Card className="custom-class">Card</Card>);

      const card = screen.getByText('Card');
      expect(card).toHaveClass('custom-class');
      expect(card).toHaveClass('rounded-lg');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<Card ref={ref as any}>Card</Card>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });

    it('accepts HTML attributes', () => {
      render(<Card data-testid="test-card">Card</Card>);

      expect(screen.getByTestId('test-card')).toBeInTheDocument();
    });
  });

  describe('CardHeader', () => {
    it('renders card header', () => {
      render(<CardHeader>Header Content</CardHeader>);

      expect(screen.getByText('Header Content')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<CardHeader>Header</CardHeader>);

      const header = container.querySelector('div');
      expect(header).toHaveClass('flex');
      expect(header).toHaveClass('flex-col');
      expect(header).toHaveClass('space-y-1.5');
      expect(header).toHaveClass('p-6');
    });

    it('accepts custom className', () => {
      render(<CardHeader className="custom-header">Header</CardHeader>);

      const header = screen.getByText('Header');
      expect(header).toHaveClass('custom-header');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<CardHeader ref={ref as any}>Header</CardHeader>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('CardTitle', () => {
    it('renders card title', () => {
      render(<CardTitle>Title Text</CardTitle>);

      expect(screen.getByText('Title Text')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<CardTitle>Title</CardTitle>);

      const title = container.querySelector('div');
      expect(title).toHaveClass('text-2xl');
      expect(title).toHaveClass('font-semibold');
      expect(title).toHaveClass('leading-none');
      expect(title).toHaveClass('tracking-tight');
    });

    it('accepts custom className', () => {
      render(<CardTitle className="text-4xl">Large Title</CardTitle>);

      const title = screen.getByText('Large Title');
      expect(title).toHaveClass('text-4xl');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<CardTitle ref={ref as any}>Title</CardTitle>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('CardDescription', () => {
    it('renders card description', () => {
      render(<CardDescription>Description text</CardDescription>);

      expect(screen.getByText('Description text')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<CardDescription>Description</CardDescription>);

      const description = container.querySelector('div');
      expect(description).toHaveClass('text-sm');
      expect(description).toHaveClass('text-muted-foreground');
    });

    it('accepts custom className', () => {
      render(<CardDescription className="text-lg">Large Description</CardDescription>);

      const description = screen.getByText('Large Description');
      expect(description).toHaveClass('text-lg');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<CardDescription ref={ref as any}>Description</CardDescription>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('CardContent', () => {
    it('renders card content', () => {
      render(<CardContent>Main content</CardContent>);

      expect(screen.getByText('Main content')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<CardContent>Content</CardContent>);

      const content = container.querySelector('div');
      expect(content).toHaveClass('p-6');
      expect(content).toHaveClass('pt-0');
    });

    it('accepts custom className', () => {
      render(<CardContent className="custom-content">Content</CardContent>);

      const content = screen.getByText('Content');
      expect(content).toHaveClass('custom-content');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<CardContent ref={ref as any}>Content</CardContent>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('CardFooter', () => {
    it('renders card footer', () => {
      render(<CardFooter>Footer content</CardFooter>);

      expect(screen.getByText('Footer content')).toBeInTheDocument();
    });

    it('applies base styles', () => {
      const { container } = render(<CardFooter>Footer</CardFooter>);

      const footer = container.querySelector('div');
      expect(footer).toHaveClass('flex');
      expect(footer).toHaveClass('items-center');
      expect(footer).toHaveClass('p-6');
      expect(footer).toHaveClass('pt-0');
    });

    it('accepts custom className', () => {
      render(<CardFooter className="justify-end">Footer</CardFooter>);

      const footer = screen.getByText('Footer');
      expect(footer).toHaveClass('justify-end');
    });

    it('forwards ref correctly', () => {
      const ref = jest.fn();

      render(<CardFooter ref={ref as any}>Footer</CardFooter>);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('Complete Card Structure', () => {
    it('renders a complete card with all components', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card Description</CardDescription>
          </CardHeader>
          <CardContent>Card Content</CardContent>
          <CardFooter>Card Footer</CardFooter>
        </Card>
      );

      expect(screen.getByText('Card Title')).toBeInTheDocument();
      expect(screen.getByText('Card Description')).toBeInTheDocument();
      expect(screen.getByText('Card Content')).toBeInTheDocument();
      expect(screen.getByText('Card Footer')).toBeInTheDocument();
    });

    it('renders card with only header and content', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Title Only</CardTitle>
          </CardHeader>
          <CardContent>Content Only</CardContent>
        </Card>
      );

      expect(screen.getByText('Title Only')).toBeInTheDocument();
      expect(screen.getByText('Content Only')).toBeInTheDocument();
    });

    it('renders card with only content', () => {
      render(
        <Card>
          <CardContent>Minimal Card</CardContent>
        </Card>
      );

      expect(screen.getByText('Minimal Card')).toBeInTheDocument();
    });
  });

  describe('Crypto Dashboard Use Case', () => {
    it('renders crypto ranking card structure', () => {
      render(
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="border-b border-gray-800">
            <CardTitle className="text-2xl font-bold text-white">
              암호화폐 순위
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div>Table content here</div>
          </CardContent>
        </Card>
      );

      expect(screen.getByText('암호화폐 순위')).toBeInTheDocument();
      expect(screen.getByText('Table content here')).toBeInTheDocument();
    });
  });

  describe('Nested Content', () => {
    it('handles complex nested content', () => {
      render(
        <Card>
          <CardContent>
            <div>
              <h3>Nested Heading</h3>
              <p>Nested paragraph</p>
              <ul>
                <li>Item 1</li>
                <li>Item 2</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      );

      expect(screen.getByText('Nested Heading')).toBeInTheDocument();
      expect(screen.getByText('Nested paragraph')).toBeInTheDocument();
      expect(screen.getByText('Item 1')).toBeInTheDocument();
      expect(screen.getByText('Item 2')).toBeInTheDocument();
    });

    it('handles multiple CardTitle and CardDescription', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>First Title</CardTitle>
            <CardDescription>First Description</CardDescription>
            <CardTitle>Second Title</CardTitle>
            <CardDescription>Second Description</CardDescription>
          </CardHeader>
        </Card>
      );

      expect(screen.getByText('First Title')).toBeInTheDocument();
      expect(screen.getByText('First Description')).toBeInTheDocument();
      expect(screen.getByText('Second Title')).toBeInTheDocument();
      expect(screen.getByText('Second Description')).toBeInTheDocument();
    });
  });

  describe('Empty Components', () => {
    it('renders empty Card', () => {
      const { container } = render(<Card />);

      const card = container.querySelector('div');
      expect(card).toBeInTheDocument();
    });

    it('renders empty CardHeader', () => {
      const { container } = render(<CardHeader />);

      const header = container.querySelector('div');
      expect(header).toBeInTheDocument();
    });

    it('renders empty CardContent', () => {
      const { container } = render(<CardContent />);

      const content = container.querySelector('div');
      expect(content).toBeInTheDocument();
    });
  });

  describe('HTML Attributes', () => {
    it('accepts onClick on Card', () => {
      const handleClick = jest.fn();
      render(<Card onClick={handleClick}>Clickable Card</Card>);

      const card = screen.getByText('Clickable Card');
      card.click();

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('accepts aria-label on Card', () => {
      render(<Card aria-label="User profile card">Profile</Card>);

      const card = screen.getByLabelText('User profile card');
      expect(card).toBeInTheDocument();
    });

    it('accepts id attribute', () => {
      render(<Card id="unique-card">Card</Card>);

      const card = screen.getByText('Card');
      expect(card).toHaveAttribute('id', 'unique-card');
    });
  });

  describe('Custom Styling', () => {
    it('allows custom border styling', () => {
      render(<Card className="border-2 border-blue-500">Custom Border</Card>);

      const card = screen.getByText('Custom Border');
      expect(card).toHaveClass('border-2');
      expect(card).toHaveClass('border-blue-500');
    });

    it('allows custom background', () => {
      render(<Card className="bg-gradient-to-r from-purple-500">Gradient</Card>);

      const card = screen.getByText('Gradient');
      expect(card).toHaveClass('bg-gradient-to-r');
    });

    it('allows custom shadow', () => {
      render(<Card className="shadow-xl">Shadow</Card>);

      const card = screen.getByText('Shadow');
      expect(card).toHaveClass('shadow-xl');
    });
  });

  describe('Edge Cases', () => {
    it('handles very long content', () => {
      const longText = 'Lorem ipsum '.repeat(100);
      const { container } = render(
        <Card>
          <CardContent>{longText}</CardContent>
        </Card>
      );

      const content = container.querySelector('.p-6.pt-0');
      expect(content).toBeInTheDocument();
      expect(content?.textContent).toContain('Lorem ipsum');
    });

    it('handles multiple cards', () => {
      render(
        <>
          <Card data-testid="card-1">Card 1</Card>
          <Card data-testid="card-2">Card 2</Card>
          <Card data-testid="card-3">Card 3</Card>
        </>
      );

      expect(screen.getByTestId('card-1')).toBeInTheDocument();
      expect(screen.getByTestId('card-2')).toBeInTheDocument();
      expect(screen.getByTestId('card-3')).toBeInTheDocument();
    });
  });
});
