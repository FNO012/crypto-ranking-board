import React from 'react';
import { render } from '@testing-library/react';
import RootLayout, { metadata } from '@/app/layout';

describe('RootLayout Component', () => {
  it('renders children correctly', () => {
    const { getByText } = render(
      <RootLayout>
        <div>Test Content</div>
      </RootLayout>
    );

    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('renders multiple children', () => {
    const { getByText } = render(
      <RootLayout>
        <div>Child 1</div>
        <div>Child 2</div>
      </RootLayout>
    );

    expect(getByText('Child 1')).toBeInTheDocument();
    expect(getByText('Child 2')).toBeInTheDocument();
  });

  it('renders without crashing when given empty children', () => {
    const { container } = render(
      <RootLayout>
        <div />
      </RootLayout>
    );

    expect(container).toBeInTheDocument();
  });
});

describe('Metadata', () => {
  it('has correct title', () => {
    expect(metadata.title).toBe('암호화폐 순위 - 실시간 가격 정보');
  });

  it('has correct description', () => {
    expect(metadata.description).toBe('비트코인, 이더리움 등 주요 암호화폐의 실시간 가격, 시가총액, 거래량을 확인하세요');
  });

  it('has generator metadata', () => {
    expect(metadata.generator).toBe('v0.dev');
  });
});
