import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, LogOut, Loader2 } from 'lucide-react';
import Navigation, { type TabId } from './components/Navigation';
import ErrorBoundary from './components/ErrorBoundary';
import { auth, loginWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';

const ChatInterface = lazy(() => import('./components/ChatInterface'));
const LearnModule = lazy(() => import('./components/LearnModule'));
const QuizModule = lazy(() => import('./components/QuizModule'));
const ElectionTimeline = lazy(() => import('./components/ElectionTimeline'));

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chat');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <>
      {/* WCAG 2.4.1: Skip navigation link — visible on keyboard focus only */}
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <div className="app-bg" aria-hidden="true" />
      <div className="app-container">
        <header className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="app-logo" style={{ fontSize: '1.4rem' }}>Electify India</h1>
          </div>
          <div>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="glass-card"
                style={{ padding: '8px 12px', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
                aria-label={`Sign out ${user.displayName ?? 'user'}`}
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt={`${user.displayName ?? 'User'} avatar`} style={{ width: 20, height: 20, borderRadius: '50%' }} referrerPolicy="no-referrer" />
                ) : (
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#fff', flexShrink: 0 }} aria-hidden="true">
                    {(user.displayName ?? 'U')[0]}
                  </span>
                )}
                <span>{user.displayName?.split(' ')[0]}</span>
                <LogOut size={14} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={loginWithGoogle}
                className="glass-card"
                style={{ padding: '8px 12px', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
                aria-label="Sign in with Google"
              >
                <LogIn size={14} aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </header>

        {/* id="main-content" is the target for the skip link above */}
        <main className="app-content" id="main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25 }}
            >
              {/* ErrorBoundary catches runtime errors in lazy-loaded components */}
              <ErrorBoundary>
                <Suspense fallback={
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '300px' }} role="status" aria-label="Loading content">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                      <Loader2 size={48} color="var(--accent-primary)" aria-hidden="true" />
                    </motion.div>
                  </div>
                }>
                  {activeTab === 'chat' && <ChatInterface />}
                  {activeTab === 'learn' && <LearnModule />}
                  {activeTab === 'quiz' && <QuizModule />}
                  {activeTab === 'timeline' && <ElectionTimeline />}
                </Suspense>
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>

        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </>
  );
}
