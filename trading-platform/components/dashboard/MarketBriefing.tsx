'use client';

import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, TrendingDown, Minus, ExternalLink } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { MARKET_BRIEFINGS } from '@/lib/mockData';

const CATEGORY_ICONS: Record<string, string> = {
  commodity: '🥇',
  forex: '💱',
  rates: '🏦',
  crypto: '₿',
  macro: '🌐',
};

const CATEGORY_COLORS: Record<string, string> = {
  commodity: '#f59e0b',
  forex: '#8b5cf6',
  rates: '#3b82f6',
  crypto: '#ff6b35',
  macro: '#00d4ff',
};

const SENTIMENT_COLORS = {
  positive: { color: '#00ff88', icon: TrendingUp, label: 'Positive' },
  negative: { color: '#ff4444', icon: TrendingDown, label: 'Negative' },
  neutral: { color: '#ffd700', icon: Minus, label: 'Neutral' },
};

export default function MarketBriefing() {
  return (
    <GlassCard className="p-4" delay={0.15}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg" style={{ background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.2)' }}>
            <Sparkles size={14} className="text-green-400" />
          </div>
          <div>
            <h2 className="text-white text-sm font-semibold">For You — Market Briefing</h2>
            <p className="text-gray-500 text-xs">AI-generated daily insights</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-green" />
          <span className="text-green-400 text-xs font-medium">Updated</span>
        </div>
      </div>

      {/* Briefing cards */}
      <div className="space-y-2.5">
        {MARKET_BRIEFINGS.map((briefing, i) => {
          const sentiment = SENTIMENT_COLORS[briefing.sentiment];
          const SentimentIcon = sentiment.icon;
          const catColor = CATEGORY_COLORS[briefing.category];

          return (
            <motion.div
              key={briefing.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="group flex gap-3 p-3 rounded-lg cursor-pointer transition-all"
              style={{
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)' } as never}
            >
              {/* Category icon */}
              <div className="flex items-start pt-0.5">
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center text-sm shrink-0"
                  style={{ background: catColor + '20', border: `1px solid ${catColor}30` }}
                >
                  {CATEGORY_ICONS[briefing.category]}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="text-white text-xs font-semibold leading-snug line-clamp-2">{briefing.title}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <SentimentIcon size={12} style={{ color: sentiment.color }} />
                  </div>
                </div>
                <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{briefing.summary}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className="text-xs px-1.5 py-0.5 rounded capitalize"
                    style={{ background: catColor + '15', color: catColor, border: `1px solid ${catColor}25` }}
                  >
                    {briefing.category}
                  </span>
                  <span className="text-gray-600 text-xs">{briefing.timestamp}</span>
                  <ExternalLink size={10} className="text-gray-700 group-hover:text-gray-400 ml-auto transition-colors" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
