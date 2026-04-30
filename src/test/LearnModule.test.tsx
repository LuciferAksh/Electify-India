import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LearnModule from '../components/LearnModule';

// Mock framer-motion hooks to avoid jsdom issues
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion') as any;
  return {
    ...actual,
    useMotionValue: () => ({ set: vi.fn(), get: () => 0 }),
    useSpring: () => ({ set: vi.fn(), get: () => 0 }),
    useTransform: () => ({ set: vi.fn(), get: () => 0 }),
    motion: {
      div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
      h2: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
      p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
      button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    },
  };
});

describe('LearnModule Component', () => {
  it('renders the header correctly', () => {
    render(<LearnModule />);
    expect(screen.getByText('📚 Learn About Elections')).toBeInTheDocument();
  });

  it('renders all educational cards', () => {
    render(<LearnModule />);
    expect(screen.getByText('Democracy in India')).toBeInTheDocument();
    expect(screen.getByText('Voter Registration')).toBeInTheDocument();
    expect(screen.getByText('EVM & VVPAT')).toBeInTheDocument();
    expect(screen.getByText('Election Commission')).toBeInTheDocument();
    expect(screen.getByText('Voting Process')).toBeInTheDocument();
    expect(screen.getByText('Voter Rights & Duties')).toBeInTheDocument();
  });

  it('toggles the flipped state when a card is clicked', () => {
    render(<LearnModule />);
    
    // Find the first card's container using the id or role
    const card = screen.getByText('Democracy in India').closest('.learn-card');
    
    // It should not have the 'flipped' class initially
    expect(card).not.toHaveClass('flipped');
    
    // Click the card
    fireEvent.click(card!);
    
    // It should now have the 'flipped' class
    expect(card).toHaveClass('flipped');
    
    // Click again
    fireEvent.click(card!);
    
    // It should be unflipped
    expect(card).not.toHaveClass('flipped');
  });
});
