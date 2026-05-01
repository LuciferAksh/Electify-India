import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendMessage, generateQuizQuestions, type ChatMessage } from '../lib/gemini';

// Mock Firebase functions module — no real network calls during tests
vi.mock('../lib/firebase', () => ({
  functions: {},
}));

vi.mock('firebase/functions', () => ({
  httpsCallable: vi.fn(),
}));

describe('sendMessage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('returns the text response from a successful Cloud Function call', async () => {
    const { httpsCallable } = await import('firebase/functions');
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(
      vi.fn().mockResolvedValue({ data: { text: 'The EVM is a standalone device.' } })
    );
    const history: ChatMessage[] = [];
    const result = await sendMessage(history, 'What is an EVM?');
    expect(result).toBe('The EVM is a standalone device.');
  });

  it('returns a non-empty string when Cloud Function fails (SDK fallback or error)', async () => {
    const { httpsCallable } = await import('firebase/functions');
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(
      vi.fn().mockRejectedValue(new Error('Function unavailable'))
    );
    const history: ChatMessage[] = [];
    const result = await sendMessage(history, 'test query');
    // Either the SDK fallback responds, OR we get the ❌ error message
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  }, 10000);

  it('handles empty message without throwing', async () => {
    const { httpsCallable } = await import('firebase/functions');
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(
      vi.fn().mockResolvedValue({ data: { text: 'Please ask me a question.' } })
    );
    const history: ChatMessage[] = [];
    const result = await sendMessage(history, '');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('includes message history in the Cloud Function call payload', async () => {
    const { httpsCallable } = await import('firebase/functions');
    const mockCallable = vi.fn().mockResolvedValue({ data: { text: 'OK' } });
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(mockCallable);
    const history: ChatMessage[] = [{ role: 'user', content: 'What is ECI?' }];
    await sendMessage(history, 'Tell me more');
    expect(mockCallable).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Tell me more', history })
    );
  });
});

describe('generateQuizQuestions', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('returns questions array from a successful Cloud Function call', async () => {
    const { httpsCallable } = await import('firebase/functions');
    const mockQuestions = [{ question: 'Q1', options: ['A', 'B', 'C', 'D'], correct: 0, explanation: 'Explanation' }];
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(
      vi.fn().mockResolvedValue({ data: { questions: mockQuestions } })
    );
    const result = await generateQuizQuestions();
    expect(result).toEqual(mockQuestions);
    expect(result.length).toBe(1);
  });

  it('returns an array when Cloud Function fails (SDK fallback or empty fallback)', async () => {
    const { httpsCallable } = await import('firebase/functions');
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(
      vi.fn().mockRejectedValue(new Error('Network error'))
    );
    const result = await generateQuizQuestions();
    // SDK fallback may succeed or return [], either way it must be an array
    expect(Array.isArray(result)).toBe(true);
  }, 15000);

  it('passes pastScore context to the Cloud Function', async () => {
    const { httpsCallable } = await import('firebase/functions');
    const mockCallable = vi.fn().mockResolvedValue({ data: { questions: [] } });
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(mockCallable);
    await generateQuizQuestions({ score: 3, total: 5 });
    expect(mockCallable).toHaveBeenCalledWith({ pastScore: { score: 3, total: 5 } });
  });

  it('passes null pastScore when no prior score exists', async () => {
    const { httpsCallable } = await import('firebase/functions');
    const mockCallable = vi.fn().mockResolvedValue({ data: { questions: [] } });
    (httpsCallable as ReturnType<typeof vi.fn>).mockReturnValue(mockCallable);
    await generateQuizQuestions(null);
    expect(mockCallable).toHaveBeenCalledWith({ pastScore: null });
  });
});
