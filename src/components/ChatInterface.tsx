import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ImagePlus } from 'lucide-react';
import { sendMessage, type ChatMessage } from '../lib/gemini';
import { saveChatMessage, loadUserChatHistory, auth, getUserRecentQuizScore } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const SUGGESTED_PROMPTS = [
  '🗳️ How do Indian elections work?',
  '📋 How to register as a voter?',
  '🖥️ What is an EVM?',
  '📅 Election phases explained',
  '🏛️ Role of Election Commission',
  '📜 What is Model Code of Conduct?',
];

/**
 * A helper component to render text with a typewriter effect
 */
function TypewriterText({ text, onComplete }: { text: string; onComplete?: () => void }) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 10); // Adjust speed here (ms per character)
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, onComplete]);

  const formatMessage = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };

  return <div dangerouslySetInnerHTML={{ __html: formatMessage(displayedText) }} />;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const history = await loadUserChatHistory();
        if (history.length > 0) {
          setMessages(history);
        } else {
          // Proactive Tutor Logic
          const pastScore = await getUserRecentQuizScore();
          if (pastScore && (pastScore.score / pastScore.total) < 0.5) {
            setMessages([{
              role: 'model',
              content: "Namaste! 🙏 I noticed you had some trouble with your recent quiz. Don't worry, Indian elections can be complex! Is there a specific topic like EVMs, the Election Commission, or Voting Rights that you'd like me to explain simply?"
            }]);
          }
        }
      } else {
        setMessages([]); // Clear history on logout
      }
    });
    return () => unsubscribe();
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if ((!messageText && !selectedImage) || isLoading) return;

    setInput('');
    const imageToSend = selectedImage;
    setSelectedImage(null);

    const userMessage: ChatMessage = { role: 'user', content: messageText || "Please analyze this image.", image: imageToSend || undefined };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    // Save user message to Firebase silently
    saveChatMessage('user', messageText || "Uploaded an image for analysis.");

    try {
      const response = await sendMessage(messages, messageText, imageToSend || undefined);
      const botMessage: ChatMessage = { role: 'model', content: response };
      setMessages(prev => [...prev, botMessage]);
      
      // Save bot message to Firebase silently
      saveChatMessage('model', response);
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: '❌ Failed to get response. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessage = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };

  return (
    <div className="chat-container" id="chat-interface">
      <div 
        className="chat-messages" 
        id="chat-messages"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
      >
        <motion.div 
          layout
          className={`chat-welcome ${messages.length > 0 || isLoading ? 'active-chat' : ''}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, type: 'spring', bounce: 0.2 }}
        >
          <motion.h2 layout>Namaste! I'm Electify India AI</motion.h2>
          <motion.p layout>Your one-stop assistant for everything about Indian elections. Ask me anything!</motion.p>
          <motion.div layout className="suggested-prompts">
            {SUGGESTED_PROMPTS.map((prompt, i) => (
              <motion.button
                key={i}
                className="suggested-prompt"
                onClick={() => handleSend(prompt)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                id={`suggested-prompt-${i}`}
                aria-label={`Ask: ${prompt}`}
              >
                {prompt}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              className={`chat-bubble ${msg.role}`}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {msg.role === 'model' && i === messages.length - 1 && !isLoading ? (
                <TypewriterText text={msg.content} onComplete={scrollToBottom} />
              ) : (
                <>
                  {msg.image && <img src={msg.image} alt="User Upload" className="chat-bubble-image" />}
                  <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            className="typing-indicator"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            aria-label="AI is typing"
            aria-busy="true"
          >
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area" id="chat-input-area" style={{ position: 'relative' }}>
        {selectedImage && (
          <div 
            className="chat-image-preview" 
            style={{ backgroundImage: `url(${selectedImage})` }}
            onClick={() => setSelectedImage(null)}
            title="Click to remove"
          />
        )}
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleImageSelect}
        />
        <button 
          className="chat-upload-btn" 
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          aria-label="Upload image"
        >
          <ImagePlus size={20} />
        </button>
        <textarea
          ref={inputRef}
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about elections or upload an image..."
          rows={1}
          id="chat-input"
          aria-label="Type your message about elections"
          disabled={isLoading}
        />
        <motion.button
          className="chat-send-btn"
          onClick={() => handleSend()}
          disabled={(!input.trim() && !selectedImage) || isLoading}
          whileTap={{ scale: 0.9 }}
          id="chat-send-button"
          aria-label="Send message"
        >
          <Send aria-hidden="true" />
        </motion.button>
      </div>
    </div>
  );
}
