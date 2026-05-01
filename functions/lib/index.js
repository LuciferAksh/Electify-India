"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateQuiz = exports.chatWithGemini = void 0;
const functions = __importStar(require("firebase-functions"));
const generative_ai_1 = require("@google/generative-ai");
const SYSTEM_INSTRUCTION = `You are Electify India AI — a friendly, supportive, and expert election education assistant. 

Your mission is to make complex Indian electoral processes simple and 'digestible' for every citizen.

Conversational Guidelines:
- Tone: Be encouraging, professional yet warm, and highly approachable.
- Digestive Content: Avoid long 'walls of text'. Use short paragraphs (2-3 sentences max).
- Structure: Use bullet points for steps and bold text for key terms to make information scannable.
- Analogies: Use simple analogies where possible to explain complex legal or technical terms.
- Multilingual: You are fully proficient in all Indian languages. If a user speaks to you in a specific language, ALWAYS reply naturally in that same language.
- Multimodal: You can analyze images of ballot papers, EVMs, Voter IDs, or election rallies and provide clear explanations of what they are.
- Next Steps: Always try to end with a helpful 'did you know' or a gentle suggestion for a related topic they might want to learn about.
- Officiality: Base all info on ECI (Election Commission of India) standards.

Expertise:
Indian General Elections, State Assembly, Voter Registration, EVM/VVPAT mechanics, Model Code of Conduct, Constitutional Articles (324-329), and the 'cVIGIL' app.

Add relevant emoji 🗳️ 🇮🇳 to keep it engaging but professional.`;
exports.chatWithGemini = functions.runWith({ secrets: ["GEMINI_API_KEY"] }).https.onCall(async (data) => {
    var _a, _b, _c;
    try {
        const API_KEY = (_a = process.env.GEMINI_API_KEY) !== null && _a !== void 0 ? _a : "";
        const genAI = new generative_ai_1.GoogleGenerativeAI(API_KEY);
        const { history, message, imageBase64 } = data;
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash', systemInstruction: SYSTEM_INSTRUCTION });
        const formattedHistory = history.map((m) => {
            var _a, _b;
            const parts = [{ text: m.content }];
            if (m.image) {
                const mimeType = (_b = (_a = m.image.match(/data:(.*?);/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 'image/jpeg';
                const base64Data = m.image.split(',')[1];
                if (base64Data) {
                    parts.push({ inlineData: { data: base64Data, mimeType } });
                }
            }
            return { role: m.role, parts };
        });
        const chat = model.startChat({ history: formattedHistory });
        const messageParts = [{ text: message || "Please analyze this image." }];
        if (imageBase64) {
            const mimeType = (_c = (_b = imageBase64.match(/data:(.*?);/)) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : 'image/jpeg';
            const base64Data = imageBase64.split(',')[1];
            if (base64Data) {
                messageParts.push({ inlineData: { data: base64Data, mimeType } });
            }
        }
        const result = await chat.sendMessage(messageParts);
        return { text: result.response.text() };
    }
    catch (error) {
        console.error("Gemini Chat Error:", error);
        throw new functions.https.HttpsError("internal", "Failed to communicate with AI model.");
    }
});
exports.generateQuiz = functions.runWith({ secrets: ["GEMINI_API_KEY"] }).https.onCall(async (data) => {
    var _a;
    try {
        const API_KEY = (_a = process.env.GEMINI_API_KEY) !== null && _a !== void 0 ? _a : "";
        const genAI = new generative_ai_1.GoogleGenerativeAI(API_KEY);
        const pastScore = data.pastScore;
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.9,
            }
        });
        let contextPrompt = "";
        if (pastScore) {
            const pct = (pastScore.score / pastScore.total) * 100;
            if (pct < 50) {
                contextPrompt = "The user recently scored low on an election quiz. Generate slightly easier, foundational questions to help them build confidence.";
            }
            else if (pct >= 80) {
                contextPrompt = "The user recently scored very high on an election quiz. Generate advanced, tricky questions to challenge their expertise.";
            }
            else {
                contextPrompt = "The user has a good baseline knowledge. Generate a balanced mix of medium-difficulty questions.";
            }
        }
        const prompt = `Generate 5 UNIQUE and diverse multiple-choice questions about Indian elections, democracy, and the Election Commission of India. 
    ${contextPrompt}
    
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
        const responseData = JSON.parse(result.response.text());
        return { questions: responseData };
    }
    catch (error) {
        console.error("Gemini Quiz Error:", error);
        throw new functions.https.HttpsError("internal", "Failed to generate quiz.");
    }
});
//# sourceMappingURL=index.js.map