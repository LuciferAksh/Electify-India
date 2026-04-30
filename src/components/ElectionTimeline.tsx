import { motion } from 'framer-motion';

interface TimelineStep {
  step: number;
  icon: string;
  title: string;
  description: string;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    step: 1,
    icon: '📢',
    title: 'Election Announcement',
    description: 'The Election Commission of India announces the election schedule. The Model Code of Conduct comes into effect immediately, regulating the behavior of political parties and candidates.',
  },
  {
    step: 2,
    icon: '📝',
    title: 'Nomination Filing',
    description: 'Candidates file their nomination papers along with an affidavit declaring criminal cases, assets, liabilities, and educational qualifications. Scrutiny of nominations follows.',
  },
  {
    step: 3,
    icon: '🔍',
    title: 'Scrutiny & Withdrawal',
    description: 'Filed nominations are scrutinized by the Returning Officer. Candidates may withdraw their nominations before the last date. The final list of contesting candidates is published.',
  },
  {
    step: 4,
    icon: '📣',
    title: 'Election Campaign',
    description: 'Political parties and candidates campaign through rallies, door-to-door visits, advertisements, and social media. Campaigning must stop 48 hours before polling day (silence period).',
  },
  {
    step: 5,
    icon: '🗳️',
    title: 'Polling Day',
    description: 'Voters cast their votes using EVMs at designated polling booths. VVPAT machines print a confirmation slip. Indelible ink is applied to prevent duplicate voting. Polling happens in phases across states.',
  },
  {
    step: 6,
    icon: '🔐',
    title: 'Sealing & Storage of EVMs',
    description: 'After polling, EVMs are sealed in the presence of candidates\' agents and stored in secure strongrooms under 24/7 CCTV surveillance and armed security until counting day.',
  },
  {
    step: 7,
    icon: '📊',
    title: 'Vote Counting',
    description: 'On counting day, EVMs are opened and votes are tallied at counting centers. Postal ballots are counted first. Results are declared constituency by constituency as counting progresses.',
  },
  {
    step: 8,
    icon: '🏆',
    title: 'Results & Government Formation',
    description: 'The party or coalition with majority (272+ seats in Lok Sabha) is invited by the President to form the government. The leader of the majority party becomes the Prime Minister.',
  },
];

export default function ElectionTimeline() {
  return (
    <div className="timeline-container" id="election-timeline">
      <motion.div
        className="timeline-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2>🗓️ Indian Election Process</h2>
        <p>Step-by-step journey from announcement to government formation</p>
      </motion.div>

      <div className="timeline-track">
        {TIMELINE_STEPS.map((step) => (
          <motion.div
            key={step.step}
            className="timeline-item"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}
            id={`timeline-step-${step.step}`}
          >
            <div className="timeline-dot" />
            <div className="timeline-card">
              <div className="timeline-step-num">Step {step.step}</div>
              <h3>
                <span>{step.icon}</span>
                {step.title}
              </h3>
              <p>{step.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
