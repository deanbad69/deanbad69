'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, TrendingUp, TrendingDown, X, Star, Tag } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { JOURNAL_ENTRIES } from '@/lib/mockData';
import type { TradeJournalEntry } from '@/lib/types';

const EMPTY_ENTRY: Partial<TradeJournalEntry> = {
  symbol: '',
  direction: 'Long',
  entry: 0,
  stopLoss: 0,
  takeProfit: 0,
  size: 1,
  notes: '',
  setup: '',
  emotions: '',
  rating: 3,
  tags: [],
};

export default function JournalPage() {
  const [entries, setEntries] = useState(JOURNAL_ENTRIES);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_ENTRY);
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'closed'>('all');

  const filtered = entries.filter(e =>
    activeTab === 'all' ? true : e.status === activeTab
  );

  const totalPnL = entries.filter(e => e.pnl != null).reduce((sum, e) => sum + (e.pnl ?? 0), 0);
  const closed = entries.filter(e => e.status === 'closed');
  const wins = closed.filter(e => (e.pnl ?? 0) > 0);
  const winRate = closed.length ? (wins.length / closed.length * 100).toFixed(1) : '0';

  const handleAddEntry = () => {
    const newEntry: TradeJournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      symbol: formData.symbol || 'XAUUSD',
      direction: formData.direction as 'Long' | 'Short',
      entry: formData.entry || 0,
      exit: null,
      stopLoss: formData.stopLoss || 0,
      takeProfit: formData.takeProfit || 0,
      size: formData.size || 1,
      pnl: null,
      status: 'open',
      notes: formData.notes || '',
      setup: formData.setup || '',
      emotions: formData.emotions || '',
      rating: formData.rating || 3,
      tags: formData.tags || [],
    };
    setEntries([newEntry, ...entries]);
    setShowForm(false);
    setFormData(EMPTY_ENTRY);
  };

  return (
    <div className="p-5 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen size={20} className="text-green-400" />
          <div>
            <h1 className="text-white text-xl font-bold">Trading Journal</h1>
            <p className="text-gray-500 text-sm">Track, analyze, and improve your trading performance</p>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm text-black"
          style={{ background: 'linear-gradient(135deg, #00ff88, #00cc6a)', boxShadow: '0 0 15px #00ff8840' }}
        >
          <Plus size={15} />
          Log Trade
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total P&L', value: `${totalPnL >= 0 ? '+' : ''}$${totalPnL.toLocaleString()}`, color: totalPnL >= 0 ? '#00ff88' : '#ff4444' },
          { label: 'Win Rate', value: `${winRate}%`, color: '#00d4ff' },
          { label: 'Total Trades', value: entries.length.toString(), color: '#8b5cf6' },
          { label: 'Open Positions', value: entries.filter(e => e.status === 'open').length.toString(), color: '#f59e0b' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-xl p-4"
            style={{ background: 'linear-gradient(135deg, rgba(10,25,47,0.85), rgba(5,15,30,0.9))', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div className="text-2xl font-bold font-mono" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-gray-500 text-xs mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs + Table */}
      <GlassCard className="overflow-hidden" delay={0.1}>
        <div className="flex items-center gap-1 p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          {['all', 'open', 'closed'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as never)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={
                activeTab === tab
                  ? { background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }
                  : { color: '#94a3b8', border: '1px solid transparent' }
              }
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Date', 'Symbol', 'Direction', 'Entry', 'SL', 'TP', 'Size', 'P&L', 'Setup', 'Rating', 'Status'].map(h => (
                  <th key={h} className="text-left text-gray-500 text-xs font-medium px-4 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry, i) => (
                <motion.tr
                  key={entry.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b transition-colors hover:bg-white/[0.02]"
                  style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                >
                  <td className="px-4 py-3 text-gray-400 text-xs font-mono">{entry.date}</td>
                  <td className="px-4 py-3 text-white text-xs font-bold font-mono">{entry.symbol}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 text-xs font-medium ${entry.direction === 'Long' ? 'text-green-400' : 'text-red-400'}`}>
                      {entry.direction === 'Long' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {entry.direction}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-300 text-xs font-mono">{entry.entry.toLocaleString()}</td>
                  <td className="px-4 py-3 text-red-400 text-xs font-mono">{entry.stopLoss.toLocaleString()}</td>
                  <td className="px-4 py-3 text-green-400 text-xs font-mono">{entry.takeProfit.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-300 text-xs font-mono">{entry.size}</td>
                  <td className="px-4 py-3">
                    {entry.pnl !== null ? (
                      <span className={`text-xs font-bold font-mono ${entry.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {entry.pnl >= 0 ? '+' : ''}${entry.pnl.toLocaleString()}
                      </span>
                    ) : <span className="text-gray-600 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{entry.setup}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }, (_, j) => (
                        <Star key={j} size={10} className={j < entry.rating ? 'text-yellow-400' : 'text-gray-700'} fill={j < entry.rating ? '#facc15' : 'none'} />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={
                        entry.status === 'open'
                          ? { background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }
                          : entry.status === 'closed'
                          ? { background: 'rgba(148,163,184,0.1)', color: '#94a3b8', border: '1px solid rgba(148,163,184,0.2)' }
                          : { background: 'rgba(255,68,68,0.1)', color: '#ff4444' }
                      }
                    >
                      {entry.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Add Trade Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xl rounded-2xl p-6"
              style={{
                background: 'linear-gradient(135deg, #0a1628, #050f1e)',
                border: '1px solid rgba(0,255,136,0.2)',
                boxShadow: '0 0 40px rgba(0,255,136,0.1)',
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-bold">Log New Trade</h2>
                <button onClick={() => setShowForm(false)}>
                  <X size={18} className="text-gray-400 hover:text-white" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Symbol', key: 'symbol', type: 'text', placeholder: 'XAUUSD' },
                  { label: 'Entry Price', key: 'entry', type: 'number', placeholder: '2340.00' },
                  { label: 'Stop Loss', key: 'stopLoss', type: 'number', placeholder: '2318.00' },
                  { label: 'Take Profit', key: 'takeProfit', type: 'number', placeholder: '2390.00' },
                  { label: 'Position Size', key: 'size', type: 'number', placeholder: '1.0' },
                  { label: 'Setup Name', key: 'setup', type: 'text', placeholder: 'Breakout Retest' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-gray-400 text-xs block mb-1">{field.label}</label>
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 rounded-lg text-sm text-white outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                      onChange={e => setFormData(p => ({ ...p, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
                    />
                  </div>
                ))}

                {/* Direction */}
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Direction</label>
                  <div className="flex gap-2">
                    {['Long', 'Short'].map(dir => (
                      <button
                        key={dir}
                        onClick={() => setFormData(p => ({ ...p, direction: dir as never }))}
                        className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
                        style={
                          formData.direction === dir
                            ? dir === 'Long'
                              ? { background: 'rgba(0,255,136,0.2)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.4)' }
                              : { background: 'rgba(255,68,68,0.2)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.4)' }
                            : { background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }
                        }
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Setup Rating</label>
                  <div className="flex gap-1 py-2">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star
                        key={n}
                        size={20}
                        className="cursor-pointer"
                        style={{ color: n <= (formData.rating || 0) ? '#facc15' : '#374151' }}
                        fill={n <= (formData.rating || 0) ? '#facc15' : 'none'}
                        onClick={() => setFormData(p => ({ ...p, rating: n }))}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mt-3">
                <label className="text-gray-400 text-xs block mb-1">Trade Notes</label>
                <textarea
                  rows={3}
                  placeholder="Describe your analysis, confluence factors, and reasoning..."
                  className="w-full px-3 py-2 rounded-lg text-sm text-white outline-none resize-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))}
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 rounded-lg text-sm text-gray-400 transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEntry}
                  className="flex-1 py-2.5 rounded-lg text-sm font-bold text-black transition-all"
                  style={{ background: 'linear-gradient(135deg, #00ff88, #00cc6a)', boxShadow: '0 0 15px #00ff8840' }}
                >
                  Log Trade
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
