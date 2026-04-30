import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ElectionTimeline from '../components/ElectionTimeline';

// Mock framer-motion since we are using jsdom which doesn't support ResizeObserver/IntersectionObserver fully
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion') as any;
  return {
    ...actual,
    motion: {
      div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
      h2: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
      p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
      button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    },
  };
});

describe('ElectionTimeline Component', () => {
  it('renders the header correctly', () => {
    render(<ElectionTimeline />);
    expect(screen.getByText('🗓️ Indian Election Process')).toBeInTheDocument();
    expect(screen.getByText('Step-by-step journey from announcement to government formation')).toBeInTheDocument();
  });

  it('renders all 8 steps of the timeline', () => {
    render(<ElectionTimeline />);
    expect(screen.getByText('Step 1')).toBeInTheDocument();
    expect(screen.getByText(/Election Announcement/i)).toBeInTheDocument();
    
    expect(screen.getByText('Step 8')).toBeInTheDocument();
    expect(screen.getByText(/Results & Government Formation/i)).toBeInTheDocument();
  });
});
