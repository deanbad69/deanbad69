'use client';

import { motion } from 'framer-motion';
import { Zap, TrendingUp, TrendingDown, Target } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { TRADE_IDEAS } from '@/lib/mockData';

export default function TradeIdeas() {
  return (
    <GlassCard className="p-4" neonBorder delay={0.3}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg" style={{ background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <Zap size={14} className="text-green-400" />
        </div>
        <h2 className="text-white text-sm font-semibold">AI Trade Ideas</h2>
        <span className="text-gray-600 text-xs ml-auto">Generated today</span>
      </div>

      <div className="space-y-3">
        {TRADE_IDEAS.map((idea, i) => (
          <motion.div
            key={idea.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
            className="rounded-lg p-3"
            style={{
              background: idea.direction === 'Long' ? 'rgba(0,255,136,0.05)' : 'rgba(255,68,68,0.05)',
              border: idea.direction === 'Long' ? '1px solid rgba(0,255,136,0.15)' : '1px solid rgba(255,68,68,0.15)',
            }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm font-mono">{idea.symbol}</span>
                <span className={`flex items-center gap-1 text-xs font-medium ${idea.direction === 'Long' ? 'text-green-400' : 'text-red-400'}`}>
                  {idea.direction === 'Long' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {idea.direction}
                </span>
                <span className="text-gray-500 text-xs">{idea.timeframe}</span>
              </div>
              <span className="text-xs font-bold" style={{ color: idea.confidence >= 70 ? '#00ff88' : '#ffd700' }}>
                {idea.confidence}%
              </span>
            </div>

            {/* Levels Grid */}
            <div className="grid grid-cols-3 gap-2 mb-2">
              {[
                { label: 'Entry', value: idea.entry.toLocaleString(), color: '#94a3b8' },
                { label: 'Stop', value: idea.stopLoss.toLocaleString(), color: '#ff4444' },
                { label: 'Target', value: idea.takeProfit.toLocaleString(), color: '#00ff88' },
              ].map(l => (
                <div key={l.label} className="text-center">
                  <div className="text-gray-600 text-xs">{l.label}</div>
                  <div className="text-xs font-bold font-mono" style={{ color: l.color }}>{l.value}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Target size={10} className="text-gray-500" />
                <span className="text-gray-500 text-xs">R:R {idea.riskReward}:1</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {idea.catalysts.slice(0, 2).map(c => (
                  <span key={c} className="text-xs text-gray-600" style={{ fontSize: '10px' }}>{c}</span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
