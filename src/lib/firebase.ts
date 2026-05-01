import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string,
};

/** Firebase app singleton */
export const app = initializeApp(firebaseConfig);

/** Firestore database instance */
export const db = getFirestore(app);

/** Firebase Auth instance */
export const auth = getAuth(app);

/** Google OAuth provider */
export const googleProvider = new GoogleAuthProvider();

/** Firebase Cloud Functions instance */
export const functions = getFunctions(app);

// Initialize Analytics lazily — only when first needed (quiz completion)
// This keeps it off the critical render path and reduces initial parse time

/**
 * Signs the current user in with a Google popup OAuth flow.
 * @returns The authenticated Firebase User, or null on failure.
 */
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error signing in with Google', error);
    return null;
  }
};

/**
 * Signs the current user out of Firebase Auth.
 */
export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out', error);
  }
};

/**
 * Persists a quiz score to Cloud Firestore and logs a Firebase Analytics event.
 * Analytics is lazy-loaded so it does not impact initial page load time.
 *
 * @param score - The number of correct answers.
 * @param total - The total number of questions in the quiz.
 */
export async function saveQuizScore(score: number, total: number) {
  try {
    const user = auth.currentUser;
    const scoresRef = collection(db, 'quiz_scores');
    await addDoc(scoresRef, {
      score,
      total,
      uid: user ? user.uid : 'anonymous',
      displayName: user ? user.displayName : 'Anonymous',
      timestamp: serverTimestamp(),
    });

    if (typeof window !== 'undefined') {
      // Dynamic import: firebase/analytics is NOT loaded on initial page load
      const { getAnalytics, logEvent } = await import('firebase/analytics');
      const analyticsService = getAnalytics(app);
      logEvent(analyticsService, 'quiz_completed', { score, total, uid: user?.uid ?? 'anonymous' });
    }
  } catch (error) {
    console.error('Error saving score to Firestore:', error);
  }
}

/**
 * Saves a single chat message to the user's Firestore chat history.
 * Only persists messages for authenticated users.
 *
 * @param role - Either 'user' or 'model'.
 * @param content - The text content of the message.
 */
export async function saveChatMessage(role: string, content: string) {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const chatRef = collection(db, 'chat_history');
    await addDoc(chatRef, {
      uid: user.uid,
      role,
      content,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error saving chat message:', error);
  }
}

/**
 * Loads the last 50 chat messages for the currently authenticated user.
 *
 * @returns An array of chat messages ordered by timestamp, or [] if unauthenticated.
 */
export async function loadUserChatHistory() {
  try {
    const user = auth.currentUser;
    if (!user) return [];

    const chatRef = collection(db, 'chat_history');
    const q = query(chatRef, where('uid', '==', user.uid), orderBy('timestamp', 'asc'), limit(50));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      role: doc.data().role as 'user' | 'model',
      content: doc.data().content as string,
    }));
  } catch (error) {
    console.error('Error loading chat history:', error);
    return [];
  }
}

/**
 * Fetches the user's most recent quiz score from Firestore.
 * Used by the Proactive Tutor and Context-Aware Quiz features.
 *
 * @returns The most recent score object, or null if no score exists or user is unauthenticated.
 */
export async function getUserRecentQuizScore(): Promise<{ score: number; total: number } | null> {
  try {
    const user = auth.currentUser;
    if (!user) return null;

    const scoresRef = collection(db, 'quiz_scores');
    const q = query(scoresRef, where('uid', '==', user.uid), orderBy('timestamp', 'desc'), limit(1));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const data = snapshot.docs[0].data();
      return { score: data.score as number, total: data.total as number };
    }
    return null;
  } catch (error) {
    console.error('Error loading recent score:', error);
    return null;
  }
}
