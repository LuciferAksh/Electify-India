import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Navigation from '../components/Navigation';

describe('Navigation Component', () => {
  it('renders all navigation tabs', () => {
    const mockOnTabChange = vi.fn();
    render(<Navigation activeTab="chat" onTabChange={mockOnTabChange} />);
    
    expect(screen.getByRole('button', { name: /Assistant/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Learn/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quiz/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Timeline/i })).toBeInTheDocument();
  });

  it('calls onTabChange when a tab is clicked', () => {
    const mockOnTabChange = vi.fn();
    render(<Navigation activeTab="chat" onTabChange={mockOnTabChange} />);
    
    const learnTab = screen.getByRole('button', { name: /Learn/i });
    fireEvent.click(learnTab);
    
    expect(mockOnTabChange).toHaveBeenCalledWith('learn');
    expect(mockOnTabChange).toHaveBeenCalledTimes(1);
  });

  it('applies active styling to the currently selected tab', () => {
    const mockOnTabChange = vi.fn();
    render(<Navigation activeTab="quiz" onTabChange={mockOnTabChange} />);
    
    const quizTab = screen.getByRole('button', { name: /Quiz/i });
    expect(quizTab).toHaveClass('active');
    expect(quizTab).toHaveAttribute('aria-current', 'page');

    const chatTab = screen.getByRole('button', { name: /Assistant/i });
    expect(chatTab).not.toHaveClass('active');
  });
});
