import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  image?: string;
}

export async function sendMessage(history: ChatMessage[], message: string, imageBase64?: string): Promise<string> {
  try {
    const chatWithGemini = httpsCallable(functions, 'chatWithGemini');
    const result = await chatWithGemini({ history, message, imageBase64 }) as { data: { text: string } };
    return result.data.text;
  } catch (error: any) {
    console.error('Gemini Cloud Function Error:', error);
    return `❌ Something went wrong: ${error.message}`;
  }
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export async function generateQuizQuestions(pastScore?: {score: number, total: number} | null): Promise<QuizQuestion[]> {
  try {
    const generateQuiz = httpsCallable(functions, 'generateQuiz');
    const result = await generateQuiz({ pastScore }) as { data: { questions: QuizQuestion[] } };
    return result.data.questions;
  } catch (error) {
    console.error('Error calling generateQuiz function:', error);
    return [];
  }
}
