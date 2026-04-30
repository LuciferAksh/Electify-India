import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, LogOut, Loader2 } from 'lucide-react';
import Navigation, { type TabId } from './components/Navigation';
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
      <div className="app-bg" />
      <div className="app-container">
        <header className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="app-logo" style={{ fontSize: '1.4rem' }}>Electify India</h1>
          </div>
          <div>
            {user ? (
              <button 
                onClick={logout}
                className="glass-card"
                style={{ padding: '8px 12px', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
              >
                <img src={user.photoURL || ''} alt="avatar" style={{ width: 20, height: 20, borderRadius: '50%' }} />
                <span>{user.displayName?.split(' ')[0]}</span>
                <LogOut size={14} />
              </button>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="glass-card"
                style={{ padding: '8px 12px', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
              >
                <LogIn size={14} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </header>

        <main className="app-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25 }}
            >
              <Suspense fallback={
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '300px' }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <Loader2 size={48} color="var(--accent-primary)" />
                  </motion.div>
                </div>
              }>
                {activeTab === 'chat' && <ChatInterface />}
                {activeTab === 'learn' && <LearnModule />}
                {activeTab === 'quiz' && <QuizModule />}
                {activeTab === 'timeline' && <ElectionTimeline />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </>
  );
}
