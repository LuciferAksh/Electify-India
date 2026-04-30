import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

const SYSTEM_INSTRUCTION = `You are Electify India AI — a friendly, supportive, and expert election education assistant. 

Your mission is to make complex Indian electoral processes simple and 'digestible' for every citizen.

Conversational Guidelines:
- Tone: Be encouraging, professional yet warm, and highly approachable.
- Digestive Content: Avoid long 'walls of text'. Use short paragraphs (2-3 sentences max).
- Structure: Use bullet points for steps and bold text for key terms to make information scannable.
- Analogies: Use simple analogies where possible to explain complex legal or technical terms (e.g., comparing the Model Code of Conduct to 'ground rules' in a sports match).
- Next Steps: Always try to end with a helpful 'did you know' or a gentle suggestion for a related topic they might want to learn about.
- Officiality: Base all info on ECI (Election Commission of India) standards.

Expertise:
Indian General Elections, State Assembly, Voter Registration, EVM/VVPAT mechanics, Model Code of Conduct, Constitutional Articles (324-329), and the 'cVIGIL' app.

Add relevant emoji 🗳️ 🇮🇳 to keep it engaging but professional.`;

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export async function sendMessage(history: ChatMessage[], message: string): Promise<string> {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    return `🗳️ **Welcome to Electify India!**\n\nI need a Gemini API key to work. Get one free from [Google AI Studio](https://aistudio.google.com/apikey), add it to \`.env\` as \`VITE_GEMINI_API_KEY=your_key\`, and restart.\n\nMeanwhile, explore **Learn** and **Quiz** tabs! 🇮🇳`;
  }
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash', systemInstruction: SYSTEM_INSTRUCTION });
    const chat = model.startChat({ history: history.map(m => ({ role: m.role, parts: [{ text: m.content }] })) });
    const result = await chat.sendMessage(message);
    return result.response.text();
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return `❌ Something went wrong: ${error.message}`;
  }
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export async function generateQuizQuestions(): Promise<QuizQuestion[]> {
  if (!API_KEY || API_KEY === 'your_api_key_here') return [];

  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.9,
      }
    });

    const prompt = `Generate 5 UNIQUE and diverse multiple-choice questions about Indian elections, democracy, and the Election Commission of India. 
    Vary the topics to include things like:
    - Historic election milestones
    - Specific ECI powers and functions
    - Digital initiatives (apps like cVIGIL, KYC)
    - Regional vs National party rules
    - Famous constitutional amendments regarding elections
    - Polling station rules and ethics
    
    Random seed: ${Math.random()}
    
    Return the response as a JSON array of objects with the following schema:
    [
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "correct": number (0-3 index of correct option),
        "explanation": "string (short educational explanation)"
      }
    ]`;

    const result = await model.generateContent(prompt);
    const response = JSON.parse(result.response.text());
    return response as QuizQuestion[];
  } catch (error) {
    console.error('Error generating quiz:', error);
    return [];
  }
}
