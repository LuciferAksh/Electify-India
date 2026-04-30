import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { saveQuizScore, getUserRecentQuizScore } from '../lib/firebase';
import { generateQuizQuestions, type QuizQuestion } from '../lib/gemini';

const STATIC_QUESTIONS: QuizQuestion[] = [
  {
    question: 'What is the minimum voting age in India?',
    options: ['16 years', '18 years', '21 years', '25 years'],
    correct: 1,
    explanation: 'The 61st Constitutional Amendment Act of 1988 reduced the voting age from 21 to 18 years.',
  },
  {
    question: 'Which article of the Indian Constitution deals with the Election Commission?',
    options: ['Article 280', 'Article 312', 'Article 324', 'Article 356'],
    correct: 2,
    explanation: 'Article 324 vests the superintendence, direction, and control of elections in the Election Commission of India.',
  },
  {
    question: 'When was the EVM first used in an Indian election?',
    options: ['1977', '1982', '1996', '2004'],
    correct: 1,
    explanation: 'EVMs were first used in 1982 in the Kerala Assembly election (Paravur constituency) on a pilot basis.',
  },
  {
    question: 'What does VVPAT stand for?',
    options: [
      'Voter Verified Paper Audit Trail',
      'Voting Verification Paper Authentication Tool',
      'Voter Validated Paper Audit Ticket',
      'Verified Voting Paper Audit Technology',
    ],
    correct: 0,
    explanation: 'VVPAT prints a paper slip showing the symbol and name of the candidate voted for, visible for 7 seconds.',
  },
  {
    question: 'National Voters Day is celebrated on which date?',
    options: ['26 January', '15 August', '25 January', '2 October'],
    correct: 2,
    explanation: 'January 25th marks National Voters Day — the founding day of the Election Commission of India in 1950.',
  },
  {
    question: 'How many Lok Sabha constituencies are there in India?',
    options: ['435', '543', '552', '600'],
    correct: 1,
    explanation: 'There are 543 Lok Sabha constituencies where members are directly elected by the people.',
  },
  {
    question: 'Which of these is NOT a national party in India as of 2024?',
    options: ['BJP', 'INC', 'AAP', 'TMC'],
    correct: 3,
    explanation: 'The Trinamool Congress (TMC) lost its national party status in 2023. Current national parties include BJP, INC, AAP, BSP, etc.',
  },
];

const LETTERS = ['A', 'B', 'C', 'D'];

type QuizState = 'start' | 'loading' | 'playing' | 'results';

export default function QuizModule() {
  const [state, setState] = useState<QuizState>('start');
  const [questions, setQuestions] = useState<QuizQuestion[]>(STATIC_QUESTIONS);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);

  const startQuiz = async () => {
    setState('loading');
    setCurrent(0);
    setSelected(null);
    setShowAnswer(false);
    setScore(0);

    try {
      const pastScore = await getUserRecentQuizScore();
      const dynamicQuestions = await generateQuizQuestions(pastScore);
      if (dynamicQuestions && dynamicQuestions.length > 0) {
        setQuestions(dynamicQuestions);
      } else {
        setQuestions(STATIC_QUESTIONS);
      }
    } catch (error) {
      console.error("Failed to generate dynamic quiz", error);
      setQuestions(STATIC_QUESTIONS);
    } finally {
      setState('playing');
    }
  };

  const handleSelect = (idx: number) => {
    if (showAnswer) return;
    setSelected(idx);
    setShowAnswer(true);
    if (idx === questions[current].correct) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      saveQuizScore(score, questions.length);
      const pct = (score / questions.length) * 100;
      if (pct >= 70) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ff9933', '#ffffff', '#138808']
        });
      }
      setState('results');
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowAnswer(false);
    }
  };

  const getOptionClass = (idx: number) => {
    if (!showAnswer) return selected === idx ? 'selected' : '';
    if (idx === questions[current].correct) return 'correct';
    if (idx === selected && idx !== questions[current].correct) return 'incorrect';
    return '';
  };

  const getResultMessage = () => {
    const pct = (score / questions.length) * 100;
    if (pct === 100) return { icon: '🏆', title: 'Perfect Score!', msg: 'You\'re an election expert! Outstanding knowledge of Indian democracy.' };
    if (pct >= 70) return { icon: '🌟', title: 'Great Job!', msg: 'You have excellent knowledge about Indian elections. Keep learning!' };
    if (pct >= 50) return { icon: '👍', title: 'Good Effort!', msg: 'You know the basics. Explore the Learn section to boost your knowledge.' };
    return { icon: '📚', title: 'Keep Learning!', msg: 'Check out the Learn tab and come back to ace this quiz!' };
  };

  if (state === 'start') {
    return (
      <div className="quiz-container" id="quiz-module">
        <motion.div
          className="quiz-start"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="quiz-start-icon">🗳️</div>
          <h2>Election Knowledge Quiz</h2>
          <p>Test your knowledge about Indian elections!</p>
          <div className="quiz-rules">
            <div className="quiz-rule">
              <div className="quiz-rule-icon">📝</div>
              <span>Questions generated by Gemini AI for a fresh challenge</span>
            </div>
            <div className="quiz-rule">
              <div className="quiz-rule-icon">✅</div>
              <span>Select the correct answer from 4 options</span>
            </div>
            <div className="quiz-rule">
              <div className="quiz-rule-icon">💡</div>
              <span>Learn from AI-generated explanations</span>
            </div>
            <div className="quiz-rule">
              <div className="quiz-rule-icon">🏆</div>
              <span>Score high and become an election expert!</span>
            </div>
          </div>
          <motion.button
            className="quiz-start-btn"
            onClick={startQuiz}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            id="quiz-start-button"
            style={{ marginTop: '24px' }}
          >
            Start Quiz 🚀
          </motion.button>
        </motion.div>
      </div>
    );
  }

  if (state === 'loading') {
    return (
      <div className="quiz-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        >
          <Loader2 size={48} color="var(--accent-primary)" />
        </motion.div>
        <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>Gemini is preparing your quiz questions...</p>
      </div>
    );
  }

  if (state === 'results') {
    const result = getResultMessage();
    return (
      <div className="quiz-container" id="quiz-results">
        <motion.div
          className="quiz-results"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="quiz-results-icon">{result.icon}</div>
          <h2>{result.title}</h2>
          <div className="score-text">{score}/{questions.length}</div>
          <p>{result.msg}</p>
          <motion.button
            className="quiz-start-btn"
            onClick={startQuiz}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            id="quiz-retry-button"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <RotateCcw size={18} /> New AI Quiz
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="quiz-container" id="quiz-playing">
      <motion.div
        className="quiz-header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2>🧠 AI Election Quiz</h2>
      </motion.div>

      <div className="quiz-progress-bar">
        <motion.div
          className="quiz-progress-fill"
          animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="quiz-question-count">
        Question {current + 1} of {questions.length}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
        >
          <div className="quiz-question">{q.question}</div>

          <div className="quiz-options">
            {q.options.map((opt, i) => (
              <motion.button
                key={i}
                className={`quiz-option ${getOptionClass(i)}`}
                onClick={() => handleSelect(i)}
                whileTap={!showAnswer ? { scale: 0.98 } : {}}
                id={`quiz-option-${i}`}
              >
                <span className="option-letter">{LETTERS[i]}</span>
                <span>{opt}</span>
              </motion.button>
            ))}
          </div>

          {showAnswer && (
            <motion.div
              className="quiz-explanation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <strong>💡 AI Explanation:</strong> {q.explanation}
            </motion.div>
          )}

          <motion.button
            className="quiz-next-btn"
            onClick={nextQuestion}
            disabled={!showAnswer}
            whileHover={showAnswer ? { scale: 1.02 } : {}}
            whileTap={showAnswer ? { scale: 0.98 } : {}}
            id="quiz-next-button"
          >
            {current + 1 >= questions.length ? 'See Results' : 'Next Question →'}
          </motion.button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
