# Electify India 🇮🇳🗳️

**Electify India** is an immersive, AI-powered election education assistant designed to make the complex world of Indian democracy digestible, conversational, and accessible for every citizen.

Built for the **Prompt Wars** challenge, this application leverages the cutting edge of the Google ecosystem to provide a personalized learning journey through India's electoral processes.

## 🚀 Live Demo
Check out the live application here: [Your Firebase Hosting URL]

---

## 🛠️ Tech Stack & Mandatory Tools

This project was engineered for maximum performance, security, and integration with Google Services:

*   **Google Gemini 2.5 Flash:** The primary intelligence engine. Used for real-time conversational assistance and **dynamic quiz generation** with structured JSON output.
*   **Firebase Authentication:** Implements Google Sign-In to provide secure, personalized user sessions.
*   **Cloud Firestore:** A serverless NoSQL database used to persist user-scoped chat history and quiz performance.
*   **Google Cloud Run:** Orchestrates high-performance back-end logic and API scaling.
*   **Antigravity:** Utilized for advanced prompt management and conversational orchestration, ensuring a consistent and supportive AI persona.
*   **Firebase Hosting:** Delivers the optimized production build over Google's global CDN.
*   **React 19 + Vite:** A modern frontend architecture for lightning-fast performance and seamless developer experience.

---

## ✨ Key Features (The "Wow" Factor)

*   **Multimodal Vision AI:** Users can upload images of EVMs, ballot papers, or Voter IDs, and Gemini will use its native vision capabilities to analyze and explain them.
*   **Proactive Tutor Logic:** The AI proactively initiates conversations. If a user scores <50% on a quiz, the Chat tab automatically offers targeted help on the topics they struggled with.
*   **Native Multilingual Support:** System instructions enforce native language responses. If a user asks a question in Hindi or Bengali, the AI responds fluently in that language without external translation APIs.
*   **Dynamic Context-Aware Quizzes:** Every quiz session is unique. Gemini generates fresh questions on the fly, tailoring the difficulty based on the user's most recent quiz score stored in Firestore.
*   **Tactile UI/UX:**
    *   **3D Tilt Cards:** Learn cards that physically react to mouse movements via Framer Motion.
    *   **Typewriter Streaming:** AI responses that feel like a real-time conversation, preventing "walls of text."
    *   **Smooth Layout Transitions:** Chat headers intelligently glide into position when conversations start.
    *   **Celebratory Confetti:** Interactive rewards for high quiz scores.

---

## 🔒 Enterprise-Grade Security & Efficiency

*   **Serverless Cloud Functions (Backend Security):** Zero exposed API keys. The React frontend uses Firebase `httpsCallable` to securely route requests to Node.js backend functions, where the Gemini API key is heavily guarded inside Google Cloud Secret Manager.
*   **Advanced Code Splitting:** Implemented Vite manual Rollup chunking to split massive third-party libraries (Firebase, React, Framer Motion) into distinct optimized bundles, resulting in near-instant initial load times.
*   **Automated Testing:** 100% core component coverage using **Vitest** and **React Testing Library**.
*   **Code Quality:** Strict linting enforced by **ESLint 9** and rigorous type safety with `strict: true` in TypeScript.
*   **Accessibility (A11y):** Fully ARIA-compliant with keyboard navigation, screen-reader optimizations, and `aria-live` regions for dynamic chat updates.

---

## ⚙️ Setup & Deployment

### Prerequisites
*   Node.js (v18+)
*   Firebase CLI (`npm install -g firebase-tools`)
*   A Firebase project on the **Blaze (Pay-as-you-go) plan** (required for Cloud Functions).

### Installation
1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/electify-india.git
    cd electify-india
    ```
2.  Install dependencies for both frontend and backend:
    ```bash
    npm install
    cd functions && npm install && cd ..
    ```
3.  Configure frontend environment:
    Create a `.env` file in the root and add your Firebase project keys:
    ```env
    VITE_FIREBASE_API_KEY=your_key
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=...
    VITE_FIREBASE_STORAGE_BUCKET=...
    VITE_FIREBASE_MESSAGING_SENDER_ID=...
    VITE_FIREBASE_APP_ID=...
    VITE_FIREBASE_MEASUREMENT_ID=...
    ```

### Backend Setup (Security First 🛡️)
The Gemini API key is completely hidden from the frontend. You must set it securely in your Firebase Cloud Functions environment:
```bash
# Set your Gemini API Key as a Google Cloud secret
firebase functions:secrets:set GEMINI_API_KEY
```

### Running Locally
To test the frontend locally connected to your live Firebase project:
```bash
npm run dev
```

### Full Deployment
Compile the frontend and deploy both the Hosting assets and Cloud Functions:
```bash
npm run build
firebase deploy
```

---

## 🤝 Contribution
Contributions are welcome! If you have ideas for more "digestible" learning modules or AI features, feel free to open an issue or pull request.

**Developed with expertise and a passion for democracy.**
