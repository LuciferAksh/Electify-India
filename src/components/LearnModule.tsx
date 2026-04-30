import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface LearnCard {
  id: string;
  icon: string;
  title: string;
  backTitle: string;
  content: string[];
}

const LEARN_CARDS: LearnCard[] = [
  {
    id: 'democracy',
    icon: '🏛️',
    title: 'Democracy in India',
    backTitle: 'The World\'s Largest Democracy',
    content: [
      'India is the world\'s largest democracy with over 960 million eligible voters.',
      'The Constitution of India (1950) establishes a parliamentary democratic republic.',
      'Citizens aged 18+ have the right to vote (61st Amendment, 1988).',
      'India follows a multi-party system with both national and regional parties.',
    ],
  },
  {
    id: 'voter-reg',
    icon: '📋',
    title: 'Voter Registration',
    backTitle: 'How to Register as a Voter',
    content: [
      'Fill Form 6 online at voters.eci.gov.in or the Voter Helpline app.',
      'Required documents: Age proof, address proof, and passport-size photo.',
      'You can also register at your nearest Electoral Registration Office.',
      'After verification, you receive your EPIC (Voter ID) card.',
      'Check your name in the electoral roll before every election.',
    ],
  },
  {
    id: 'evm',
    icon: '🖥️',
    title: 'EVM & VVPAT',
    backTitle: 'Electronic Voting Machines',
    content: [
      'EVMs were first used in 1982 in Kerala and fully adopted by 2004.',
      'Each EVM has a Control Unit (with presiding officer) and Ballot Unit (in booth).',
      'VVPAT (Voter Verified Paper Audit Trail) prints a slip showing your vote for 7 seconds.',
      'EVMs are standalone devices with no internet/WiFi — they cannot be hacked remotely.',
      'Supreme Court mandated VVPAT with all EVMs from 2019 elections.',
    ],
  },
  {
    id: 'eci',
    icon: '⚖️',
    title: 'Election Commission',
    backTitle: 'Election Commission of India',
    content: [
      'Established on 25 January 1950 — celebrated as National Voters Day.',
      'Article 324 of the Constitution vests the ECI with election superintendence.',
      'It consists of the Chief Election Commissioner and two Election Commissioners.',
      'ECI is responsible for conducting free, fair, and transparent elections.',
      'It enforces the Model Code of Conduct during election periods.',
    ],
  },
  {
    id: 'process',
    icon: '🗳️',
    title: 'Voting Process',
    backTitle: 'Step-by-Step Voting Guide',
    content: [
      '1. Find your polling station using the Voter Helpline app or ECI website.',
      '2. Carry your Voter ID (EPIC) or any of 12 approved photo ID documents.',
      '3. Get your finger marked with indelible ink at the polling booth.',
      '4. Enter the booth, find your candidate on the Ballot Unit, press the blue button.',
      '5. Check the VVPAT slip to verify your vote was recorded correctly.',
    ],
  },
  {
    id: 'rights',
    icon: '📜',
    title: 'Voter Rights & Duties',
    backTitle: 'Your Electoral Rights',
    content: [
      'Right to vote is a constitutional right under Article 326.',
      'NOTA (None of the Above) option available since 2013 Supreme Court ruling.',
      'Right to know candidates\' criminal, financial, and educational background.',
      'Duty to vote responsibly and not be influenced by money or gifts.',
      'Report electoral malpractices via cVIGIL app for swift action by ECI.',
    ],
  },
];

function TiltCard({ card, isFlipped, onClick, index }: { card: LearnCard; isFlipped: boolean; onClick: () => void; index: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={`learn-card ${isFlipped ? 'flipped' : ''}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ delay: index * 0.08, duration: 0.5, type: 'spring' }}
      id={`learn-card-${card.id}`}
    >
      <div className="learn-card-inner">
        <div className="learn-card-front">
          <span className="card-icon">{card.icon}</span>
          <h3>{card.title}</h3>
          <span className="card-hint">Tap to learn →</span>
        </div>
        <div className="learn-card-back">
          <h4>{card.backTitle}</h4>
          <ul>
            {card.content.map((point, j) => (
              <li key={j}>{point}</li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function LearnModule() {
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());

  const toggleCard = (id: string) => {
    setFlippedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="learn-container" id="learn-module">
      <motion.div
        className="learn-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2>📚 Learn About Elections</h2>
        <p>Tap any card to flip and learn more</p>
      </motion.div>

      <div className="learn-grid">
        {LEARN_CARDS.map((card, i) => (
          <TiltCard 
            key={card.id}
            card={card}
            index={i}
            isFlipped={flippedCards.has(card.id)}
            onClick={() => toggleCard(card.id)}
          />
        ))}
      </div>
    </div>
  );
}
