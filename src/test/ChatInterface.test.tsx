import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChatInterface from '../components/ChatInterface';

// --- Mocks ---

vi.mock('../lib/firebase', () => ({
  auth: { currentUser: null },
  saveChatMessage: vi.fn().mockResolvedValue(undefined),
  loadUserChatHistory: vi.fn().mockResolvedValue([]),
  getUserRecentQuizScore: vi.fn().mockResolvedValue(null),
}));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth: unknown, callback: (user: null) => void) => {
    callback(null);
    return vi.fn(); // returns unsubscribe function
  }),
}));

vi.mock('../lib/gemini', () => ({
  sendMessage: vi.fn().mockResolvedValue('Mocked AI response about Indian elections.'),
}));

vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion') as Record<string, unknown>;
  return {
    ...actual,
    motion: {
      div: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => <div {...props}>{children}</div>,
      h2: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => <h2 {...props}>{children}</h2>,
      p: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => <p {...props}>{children}</p>,
      button: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => <button {...props}>{children}</button>,
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useMotionValue: () => ({ set: vi.fn(), get: () => 0 }),
    useSpring: () => ({ set: vi.fn(), get: () => 0 }),
    useTransform: () => '0deg',
  };
});

// --- Tests ---

describe('ChatInterface Component', () => {
  it('renders the welcome heading', () => {
    render(<ChatInterface />);
    expect(screen.getByText(/Namaste! I'm Electify India AI/i)).toBeInTheDocument();
  });

  it('renders the welcome subtitle', () => {
    render(<ChatInterface />);
    expect(screen.getByText(/Your one-stop assistant for everything about Indian elections/i)).toBeInTheDocument();
  });

  it('renders suggested prompt chips', () => {
    render(<ChatInterface />);
    expect(screen.getByText(/How do Indian elections work/i)).toBeInTheDocument();
    expect(screen.getByText(/How to register as a voter/i)).toBeInTheDocument();
  });

  it('renders the message input textarea', () => {
    render(<ChatInterface />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('has an accessible send button', () => {
    render(<ChatInterface />);
    expect(screen.getByLabelText('Send message')).toBeInTheDocument();
  });

  it('has an accessible upload image button', () => {
    render(<ChatInterface />);
    expect(screen.getByLabelText('Upload image')).toBeInTheDocument();
  });

  it('renders the live chat region for screen readers', () => {
    render(<ChatInterface />);
    const liveRegion = screen.getByRole('log');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
  });
});
