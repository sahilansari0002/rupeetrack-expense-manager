import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, IndianRupee, PieChart, Bell, Target } from 'lucide-react';

const steps = [
  {
    icon: IndianRupee,
    title: 'Your month in one place.',
    copy: 'See what came in, what went out and how much is left for each day.',
  },
  {
    icon: PieChart,
    title: 'Know where it goes.',
    copy: 'Add an expense as you go. Check your spending by category in Analytics.',
  },
  {
    icon: Target,
    title: 'Make room for goals.',
    copy: 'Add income and set a budget. Preview a purchase before logging it.',
  },
  {
    icon: Bell,
    title: 'Remember the bills.',
    copy: 'Set reminders for subscriptions and payments in Settings.',
  },
];
export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [index, setIndex] = useState(0);
  const { icon: Icon, title, copy } = steps[index];
  return (
    <main className="intro">
      <div className="flex justify-between items-center">
        <strong>RupeeTrack</strong>
        <button onClick={onComplete}>Skip intro</button>
      </div>
      <motion.section
        key={index}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="coin">
          <Icon size={62} />
        </div>
        <div>
          <small>0{index + 1} / 04</small>
          <h1>{title}</h1>
          <p>{copy}</p>
          <button
            className="start"
            onClick={() => (index === 3 ? onComplete() : setIndex(index + 1))}
          >
            {index === 3 ? 'Open dashboard' : 'Continue'} <ArrowRight />
          </button>
        </div>
      </motion.section>
    </main>
  );
}
