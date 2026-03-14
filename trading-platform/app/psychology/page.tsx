'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Target } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

const PSYCHOLOGY_METRICS = [
  { subject: 'Discipline', A: 82 },
  { subject: 'Patience', A: 68 },
  { subject: 'Risk Mgmt', A: 91 },
  { subject: 'Consistency', A: 74 },
  { subject: 'Emotions', A: 63 },
  { subject: 'Process', A: 88 },
];

const HABITS = [
  { habit: 'Pre-market preparation', completed: true, streak: 18 },
  { habit: 'Reviewed trading plan', completed: true, streak: 12 },
  { habit: 'Journaled all trades', completed: true, streak: 7 },
  { habit: 'Respected stop losses', completed: true, streak: 21 },
  { habit: 'Avoided FOMO trades', completed: false, streak: 0 },
  { habit: 'Meditation / mindfulness', completed: false, streak: 0 },
];

const BIASES = [
  { name: 'Confirmation Bias', severity: 'Medium', description: 'Tendency to seek information confirming existing trade ideas', color: '#ffd700' },
  { name: 'Loss Aversion', severity: 'Low', description: 'Slight tendency to hold losers too long', color: '#00ff88' },
  { name: 'FOMO', severity: 'High', description: 'Entering late on missed breakouts - review 3 entries this week', color: '#ff4444' },
  { name: 'Overconfidence', severity: 'Low', description: 'Position sizing is well-controlled', color: '#00ff88' },
];

const MOOD_LOG = [
  { date: 'May 3', mood: 9, discipline: 8, focus: 9, note: 'Great prep, caught the Gold breakout clean' },
  { date: 'May 2', mood: 7, discipline: 7, focus: 6, note: 'Distracted, took 2 low-quality setups' },
  { date: 'May 1', mood: 8, discipline: 9, focus: 8, note: 'Excellent patience on BTCUSD entry' },
  { date: 'Apr 30', mood: 5, discipline: 4, focus: 5, note: 'Chased GBP, hit SL. Emotional trading.' },
];

export default function PsychologyPage() {
  const [moodToday, setMoodToday] = useState(7);

  return (
    <div className="p-5 max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Brain size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">Trading Psychology</h1>
          <p className="text-gray-500 text-sm">Mental edge tracking, bias detection, and behavioral coaching</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Radar Chart */}
        <GlassCard className="p-4" delay={0}>
          <h3 className="text-white text-sm font-semibold mb-3">Performance Psychology Score</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={PSYCHOLOGY_METRICS}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Radar name="Score" dataKey="A" stroke="#00ff88" fill="#00ff88" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="text-center">
            <div className="text-3xl font-bold neon-text font-mono">77</div>
            <div className="text-gray-500 text-xs">Overall Psychology Score</div>
          </div>
        </GlassCard>

        {/* Daily Mood Log */}
        <GlassCard className="p-4" delay={0.1}>
          <h3 className="text-white text-sm font-semibold mb-3">Daily Mood & Focus</h3>

          {/* Today's Input */}
          <div className="mb-4 p-3 rounded-lg" style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)' }}>
            <div className="text-gray-400 text-xs mb-2">Today&apos;s mood (1-10):</div>
            <div className="flex gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  onClick={() => setMoodToday(n)}
                  className="w-7 h-7 rounded text-xs font-bold transition-all"
                  style={
                    n <= moodToday
                      ? { background: '#00ff88', color: '#000' }
                      : { background: 'rgba(255,255,255,0.05)', color: '#94a3b8' }
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {MOOD_LOG.map((log, i) => (
              <motion.div
                key={log.date}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-2 rounded-lg"
                style={{ background: 'rgba(255,255,255,0.025)' }}
              >
                <span className="text-gray-500 text-xs w-12 shrink-0">{log.date}</span>
                <div className="flex gap-1">
                  {Array.from({ length: 10 }, (_, j) => (
                    <div key={j} className="w-1.5 h-4 rounded-sm" style={{ background: j < log.mood ? '#00ff88' : 'rgba(255,255,255,0.08)' }} />
                  ))}
                </div>
                <span className="text-gray-500 text-xs truncate flex-1">{log.note}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Habits Tracker */}
        <GlassCard className="p-4" delay={0.15}>
          <h3 className="text-white text-sm font-semibold mb-3">Daily Trading Habits</h3>
          <div className="space-y-2.5">
            {HABITS.map((habit, i) => (
              <motion.div
                key={habit.habit}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                className="flex items-center gap-3"
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${habit.completed ? 'bg-green-400' : 'bg-gray-700'}`}>
                  {habit.completed
                    ? <CheckCircle size={12} className="text-black" />
                    : <div className="w-2 h-2 rounded-full bg-gray-500" />
                  }
                </div>
                <span className={`text-xs flex-1 ${habit.completed ? 'text-gray-300' : 'text-gray-500'}`}>{habit.habit}</span>
                {habit.streak > 0 && (
                  <span className="text-xs font-bold" style={{ color: '#f59e0b' }}>🔥 {habit.streak}</span>
                )}
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Cognitive Biases */}
      <GlassCard className="p-4" delay={0.2}>
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={15} className="text-yellow-400" />
          <h3 className="text-white text-sm font-semibold">Cognitive Bias Detection</h3>
          <span className="ml-auto text-gray-500 text-xs">AI-analyzed from your journal entries</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {BIASES.map((bias, i) => (
            <motion.div
              key={bias.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.07 }}
              className="rounded-lg p-3"
              style={{ background: `${bias.color}08`, border: `1px solid ${bias.color}25` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-xs font-semibold">{bias.name}</span>
                <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ background: `${bias.color}20`, color: bias.color }}>
                  {bias.severity}
                </span>
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">{bias.description}</p>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* AI Coaching */}
      <GlassCard neonBorder className="p-4" delay={0.25}>
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg" style={{ background: 'rgba(0,255,136,0.12)' }}>
            <Target size={14} className="text-green-400" />
          </div>
          <h3 className="text-white text-sm font-semibold">AI Coaching Insights</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { title: 'Strength', text: 'Excellent risk management — you\'ve respected your stop losses 21 days in a row. Your position sizing is disciplined and systematic.', color: '#00ff88' },
            { title: 'Focus Area', text: 'FOMO continues to be your primary weakness. You entered 3 trades late this week after the initial signal. Consider waiting for retests.', color: '#ffd700' },
            { title: 'This Week\'s Goal', text: 'Only enter trades that score 7+ on your checklist. Log your emotional state before every trade. Review entries at session end.', color: '#00d4ff' },
          ].map(c => (
            <div key={c.title} className="rounded-lg p-3" style={{ background: `${c.color}08`, border: `1px solid ${c.color}18` }}>
              <div className="font-semibold text-xs mb-1.5" style={{ color: c.color }}>{c.title}</div>
              <p className="text-gray-400 text-xs leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
