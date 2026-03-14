'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import type { MacroCard } from '@/lib/types';

interface MacroDeskCardProps {
  card: MacroCard;
  index: number;
}

const SENTIMENT_CONFIG = {
  Bullish: {
    color: '#00ff88',
    bg: 'rgba(0,255,136,0.08)',
    border: 'rgba(0,255,136,0.25)',
    icon: TrendingUp,
    glow: '0 0 15px rgba(0,255,136,0.2)',
  },
  Bearish: {
    color: '#ff4444',
    bg: 'rgba(255,68,68,0.08)',
    border: 'rgba(255,68,68,0.25)',
    icon: TrendingDown,
    glow: '0 0 15px rgba(255,68,68,0.2)',
  },
  Neutral: {
    color: '#ffd700',
    bg: 'rgba(255,215,0,0.08)',
    border: 'rgba(255,215,0,0.25)',
    icon: Minus,
    glow: '0 0 15px rgba(255,215,0,0.2)',
  },
};

const CATEGORY_COLORS = {
  commodity: '#f59e0b',
  index: '#3b82f6',
  forex: '#8b5cf6',
  crypto: '#ff6b35',
};

export default function MacroDeskCard({ card, index }: MacroDeskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const config = SENTIMENT_CONFIG[card.sentiment];
  const Icon = config.icon;
  const categoryColor = CATEGORY_COLORS[card.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="rounded-xl overflow-hidden cursor-pointer"
      onClick={() => setExpanded(!expanded)}
      style={{
        background: 'linear-gradient(135deg, rgba(10, 25, 47, 0.9) 0%, rgba(5, 15, 30, 0.95) 100%)',
        border: `1px solid ${config.border}`,
        boxShadow: expanded ? config.glow : '0 2px 12px rgba(0,0,0,0.3)',
        transition: 'box-shadow 0.3s ease',
      }}
    >
      {/* Top accent bar */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${config.color}, transparent)` }} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded"
                style={{ background: categoryColor + '20', color: categoryColor, border: `1px solid ${categoryColor}40` }}
              >
                {card.category.toUpperCase()}
              </span>
            </div>
            <div className="text-white font-bold text-lg font-mono mt-1">{card.symbol}</div>
            <div className="text-gray-500 text-xs">{card.name}</div>
          </div>

          <div className="text-right">
            <div className="text-white font-mono font-bold text-base">
              {card.category === 'forex'
                ? card.price.toFixed(4)
                : card.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              }
            </div>
            <div className={`text-sm font-medium font-mono ${card.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {card.change >= 0 ? '+' : ''}{card.change.toFixed(card.category === 'forex' ? 4 : 2)}
              {' '}({card.change >= 0 ? '+' : ''}{card.changePct.toFixed(2)}%)
            </div>
          </div>
        </div>

        {/* Sentiment Badge */}
        <div className="flex items-center gap-2 mb-3">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
            style={{ background: config.bg, border: `1px solid ${config.border}` }}
          >
            <Icon size={13} style={{ color: config.color }} />
            <span className="text-xs font-bold" style={{ color: config.color }}>{card.sentiment}</span>
          </div>

          {/* Confidence bar */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-500 text-xs">Confidence</span>
              <span className="text-xs font-bold" style={{ color: config.color }}>{card.confidence}%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${card.confidence}%` }}
                transition={{ delay: index * 0.1 + 0.4, duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${config.color}, ${config.color}88)` }}
              />
            </div>
          </div>

          <div className="ml-1">
            {expanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
          </div>
        </div>

        {/* Expanded Analysis */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                {/* AI Analysis */}
                <div className="mb-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Zap size={11} className="text-green-400" />
                    <span className="text-xs font-semibold text-gray-300">AI Analysis</span>
                  </div>
                  <p className="text-gray-400 text-xs leading-relaxed">{card.analysis}</p>
                </div>

                {/* Macro Drivers */}
                <div>
                  <span className="text-xs font-semibold text-gray-300 block mb-2">Macro Drivers</span>
                  <div className="flex flex-wrap gap-1.5">
                    {card.drivers.map((driver) => (
                      <span
                        key={driver}
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          color: '#94a3b8',
                        }}
                      >
                        {driver}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
