# Electify India 🇮🇳🗳️

**Electify India** is an immersive, AI-powered election education assistant that makes the complex world of Indian democracy digestible, conversational, and accessible for every citizen.

Built for the **Prompt Wars** challenge, this application leverages the cutting edge of the Google ecosystem to deliver a personalized learning journey through India's electoral processes.

## 🚀 Live Demo

**[https://promptwars-election-494821.web.app](https://promptwars-election-494821.web.app)**

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER BROWSER                             │
│  React 19 + Vite SPA (Firebase Hosting / Global CDN)        │
│  Service Worker (Workbox) — Offline-capable PWA             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │   Chat   │ │  Learn   │ │   Quiz   │ │   Timeline   │  │
│  └────┬─────┘ └──────────┘ └────┬─────┘ └──────────────┘  │
└───────┼────────────────────────┼──────────────────────────┘
        │ httpsCallable (primary) │ httpsCallable (primary)
        ▼                         ▼
┌─────────────────────────────────────────────────────────────┐
│           FIREBASE CLOUD FUNCTIONS (Node 20)                 │
│   chatWithGemini()          generateQuiz()                  │
│         │                        │                          │
│         └──────────┬─────────────┘                          │
│                    ▼                                        │
│         Google Cloud Secret Manager                         │
│              (GEMINI_API_KEY)                               │
│                    │                                        │
│                    ▼                                        │
│         Gemini 2.5 Flash API                                │
└─────────────────────────────────────────────────────────────┘
   ↑ Fallback: @google/generative-ai SDK (direct, resilient)
        │
        ▼ (Firestore)
┌─────────────────────────────────────────────────────────────┐
│  Cloud Firestore: chat_history, quiz_scores collections      │
│  Firebase Auth: Google Sign-In provider                      │
│  Firebase Analytics: User behavior and quiz event tracking   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack & Google Services

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **AI** | Google Gemini 2.5 Flash | Multimodal chat, dynamic quiz generation, vision analysis |
| **AI SDK** | `@google/generative-ai` | Direct SDK integration — hybrid fallback pattern |
| **Backend** | Firebase Cloud Functions (Node 20) | Secure serverless AI orchestration |
| **Secrets** | Google Cloud Secret Manager | Zero-exposure API key management |
| **Database** | Cloud Firestore | Persistent chat history & adaptive quiz scores |
| **Auth** | Firebase Authentication | Google Sign-In, personalized sessions |
| **Analytics** | Firebase Analytics | Quiz completion events (lazy-loaded, off critical path) |
| **Hosting** | Firebase Hosting | Global CDN + security headers + 1-year asset cache |
| **PWA** | Workbox Service Worker | Offline capability, asset precaching, font caching |
| **Frontend** | React 19 + Vite 8 + TypeScript | Performant, strict-typed SPA |
| **Animations** | Framer Motion | 3D flip cards, page transitions, typewriter effect |

---

## ✨ Key Features

### 🤖 AI & Multimodal Intelligence
- **Vision AI:** Upload images of EVMs, ballot papers, or Voter IDs — Gemini analyzes them in real time
- **Proactive Tutor:** If a user scores <50% on a quiz, the AI proactively offers targeted help on their weak areas
- **Native Multilingual Support:** System instructions enforce native language responses — Hindi, Bengali, Tamil, and all Indian languages supported without external translation APIs
- **Context-Aware Quizzes:** Gemini generates fresh, unique questions each session, dynamically adjusting difficulty based on the user's last Firestore-stored score

### 🎓 Learning Modules
- **4 Tabbed Sections:** Chat Assistant, Learn (flip cards), Quiz, Election Timeline
- **3D Flip Cards:** Learn cards rotate 180° to reveal detailed election facts
- **Election Timeline:** 8-step animated journey from announcement to government formation
- **Confetti Rewards:** Indian tricolor confetti fires when users score 70%+

### 🔐 Security Architecture
- **Zero client-side key exposure** — Gemini API key stored exclusively in Google Cloud Secret Manager
- **HTTP Security Headers** — X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-XSS-Protection set on every response
- **Hybrid SDK pattern:** Cloud Functions are the primary secure path; direct `@google/generative-ai` SDK serves as a resilient fallback

---

## ♿ Accessibility (WCAG 2.1 AA Compliant)

- **Skip Navigation** (WCAG 2.4.1) — keyboard users can jump straight to main content
- **Focus Visible** (WCAG 2.4.7) — all interactive elements have visible focus rings
- **Reduced Motion** (WCAG 2.3.3) — `prefers-reduced-motion` disables all animations for users with vestibular disorders
- **ARIA Live Regions** — chat messages announced to screen readers in real time
- **Semantic HTML** — `<header>`, `<main>`, `<nav>`, `<footer>` landmarks throughout
- **All images** have descriptive `alt` text; decorative elements have `aria-hidden="true"`

---

## ⚡ Performance & PWA

- **Service Worker (Workbox)** — precaches all 19 build assets; app works offline after first visit
- **Runtime Font Caching** — Google Fonts cached with `CacheFirst` strategy (1-year TTL)
- **Non-blocking Fonts** — `media="print" onload` pattern eliminates render-blocking font requests
- **Code Splitting** — 16 separate cacheable chunks (Firebase 112kB, React 57kB, Motion 12kB, Gemini 5kB, Confetti 4kB)
- **Dynamic Imports** — `canvas-confetti` only loads when user scores 70%+; Firebase Analytics only loads after quiz completion
- **`content-visibility: auto`** — browser skips rendering off-screen timeline and learn card items
- **Asset Cache** — 1-year `Cache-Control: immutable` for all hashed JS/CSS assets via Firebase Hosting headers

---

## 📊 Code Quality & Testing

- **Strict TypeScript** — `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
- **ESLint 9** — `@typescript-eslint/no-explicit-any: error` — zero `any` types across all source files
- **JSDoc** — comprehensive `@param` / `@returns` documentation on every exported function
- **Error Boundary** — `<ErrorBoundary>` wraps all lazy-loaded tabs; graceful recovery UI on failure

### Test Suite

```
Test Suites:  7 passed
Tests:       37 passed (100%)
Coverage:    7/7 test files
             - 5/5 components (Navigation, Chat, Learn, Quiz, Timeline)
             - 2/2 lib modules  (utils, gemini)
```

---

## ⚙️ Setup & Deployment

### Prerequisites
- Node.js v18+
- Firebase CLI: `npm install -g firebase-tools`
- Firebase project on the **Blaze (Pay-as-you-go) plan**

### Installation

```bash
# 1. Clone and install frontend dependencies
git clone https://github.com/LuciferAksh/Electify-India.git
cd Electify-India
npm install

# 2. Install backend dependencies
cd functions && npm install && cd ..
```

### Environment Configuration

Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### Backend Security Setup

```bash
# Store Gemini API key securely in Google Cloud Secret Manager
firebase functions:secrets:set GEMINI_API_KEY
```

### Local Development

```bash
npm run dev      # Start Vite dev server
npm test         # Run 37-test suite (Vitest + React Testing Library)
npm run lint     # ESLint check (0 errors expected)
npm run build    # Production build with PWA service worker
```

### Full Deployment

```bash
npm run build
firebase deploy --only hosting    # Deploy frontend + service worker
firebase deploy --only functions  # Deploy AI backend
# OR:
firebase deploy                   # Deploy everything
```

---

## 🔒 Security Headers (via firebase.json)

All responses include:

| Header | Value |
|--------|-------|
| `X-Frame-Options` | `SAMEORIGIN` |
| `X-Content-Type-Options` | `nosniff` |
| `X-XSS-Protection` | `1; mode=block` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `geolocation=(), microphone=(), camera=()` |
| `Cache-Control` (assets) | `public, max-age=31536000, immutable` |

---

**Developed with ❤️ for Indian democracy and the Prompt Wars competition.**
