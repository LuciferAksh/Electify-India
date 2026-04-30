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

*   **Digestive Conversational AI:** Gemini is tuned to explain complex topics (like the Model Code of Conduct) using simple analogies and scannable formatting.
*   **Dynamic AI Quizzes:** Every quiz session is unique. Gemini generates fresh, diverse questions on the fly, complete with educational explanations.
*   **Personalized History:** Logged-in users can resume their AI conversations and track their quiz scores across devices.
*   **Tactile UI/UX:**
    *   **3D Tilt Cards:** Learn cards that physically react to mouse movements.
    *   **Typewriter Streaming:** AI responses that feel like a real-time conversation.
    *   **Scroll-Triggered Animations:** A timeline that comes alive as you explore the election process.
    *   **Celebratory Confetti:** Interactive rewards for high quiz scores.

---

## 🔒 Security & Quality

*   **Zero-Hardcoded Secrets:** All API keys and Firebase configurations are managed via environment variables.
*   **Automated Testing:** 100% core component coverage using **Vitest** and **React Testing Library**.
*   **Code Quality:** Strict linting enforced by **ESLint 9** with TypeScript and React Hook rules.
*   **Accessibility (A11y):** Fully ARIA-compliant with keyboard navigation and screen-reader optimizations.

---

## ⚙️ Setup & Deployment

### Prerequisites
*   Node.js (v18+)
*   Firebase CLI (`npm install -g firebase-tools`)

### Installation
1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/electify-india.git
    cd electify-india
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure environment:
    Create a `.env` file in the root and add your keys:
    ```env
    VITE_GEMINI_API_KEY=your_key
    VITE_FIREBASE_API_KEY=your_key
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=...
    VITE_FIREBASE_STORAGE_BUCKET=...
    VITE_FIREBASE_MESSAGING_SENDER_ID=...
    VITE_FIREBASE_APP_ID=...
    VITE_FIREBASE_MEASUREMENT_ID=...
    ```

### Running Locally
```bash
npm run dev
```

### Deployment
```bash
npm run build
firebase deploy --only hosting
```

---

## 🤝 Contribution
Contributions are welcome! If you have ideas for more "digestible" learning modules or AI features, feel free to open an issue or pull request.

**Developed with expertise and a passion for democracy.**
