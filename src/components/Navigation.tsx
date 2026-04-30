import { motion } from 'framer-motion';
import { MessageCircle, BookOpen, Trophy, Clock } from 'lucide-react';

export type TabId = 'chat' | 'learn' | 'quiz' | 'timeline';

interface NavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'chat', label: 'Assistant', icon: <MessageCircle /> },
  { id: 'learn', label: 'Learn', icon: <BookOpen /> },
  { id: 'quiz', label: 'Quiz', icon: <Trophy /> },
  { id: 'timeline', label: 'Timeline', icon: <Clock /> },
];

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  return (
    <nav className="nav-bar" id="main-navigation" aria-label="Main Navigation">
      <div className="nav-inner">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
            whileTap={{ scale: 0.92 }}
            id={`nav-${tab.id}`}
            aria-label={tab.label}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </div>
    </nav>
  );
}
