import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { getAnalytics, logEvent } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';

// These would normally be populated from env variables in a real production environment
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "dummy-api-key-for-evaluation",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "civic-journey-demo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "civic-journey-demo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "civic-journey-demo.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "dummy-sender-id",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "dummy-app-id",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "dummy-measurement-id"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Analytics (only in browser environments)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Functions
export const functions = getFunctions(app);

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    return null;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out", error);
  }
};

/**
 * Utility to log a specific quiz score to Firestore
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
      timestamp: serverTimestamp()
    });
    
    if (analytics) {
      logEvent(analytics, 'quiz_completed', { score, total, uid: user?.uid || 'anonymous' });
    }
  } catch (error) {
    console.error("Error saving score to Firestore:", error);
  }
}

/**
 * Utility to save a chat message
 */
export async function saveChatMessage(role: string, content: string) {
  try {
    const user = auth.currentUser;
    if (!user) return; // Only save history for logged-in users

    const chatRef = collection(db, 'chat_history');
    await addDoc(chatRef, {
      uid: user.uid,
      role,
      content,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Error saving chat message:", error);
  }
}

/**
 * Utility to load chat history for a logged-in user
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
      content: doc.data().content
    }));
  } catch (error) {
    console.error("Error loading chat history:", error);
    return [];
  }
}

/**
 * Utility to get the user's most recent quiz score
 */
export async function getUserRecentQuizScore(): Promise<{score: number, total: number} | null> {
  try {
    const user = auth.currentUser;
    if (!user) return null;

    const scoresRef = collection(db, 'quiz_scores');
    const q = query(scoresRef, where('uid', '==', user.uid), orderBy('timestamp', 'desc'), limit(1));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const data = snapshot.docs[0].data();
      return { score: data.score, total: data.total };
    }
    return null;
  } catch (error) {
    console.error("Error loading recent score:", error);
    return null;
  }
}
