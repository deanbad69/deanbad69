'use client';

import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, Activity, Target } from 'lucide-react';

const STATS = [
  {
    label: 'Portfolio P&L',
    value: '+$7,280',
    change: '+12.4%',
    up: true,
    icon: DollarSign,
    color: '#00ff88',
    desc: 'This month',
  },
  {
    label: 'Win Rate',
    value: '68.5%',
    change: '+4.2%',
    up: true,
    icon: Target,
    color: '#00d4ff',
    desc: 'Last 30 trades',
  },
  {
    label: 'Active Positions',
    value: '3',
    change: '+1 today',
    up: true,
    icon: Activity,
    color: '#8b5cf6',
    desc: 'Open trades',
  },
  {
    label: 'AI Signals',
    value: '12',
    change: '8 Bullish · 4 Bear',
    up: null,
    icon: TrendingUp,
    color: '#f59e0b',
    desc: 'Generated today',
  },
];

export default function DashboardStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STATS.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl p-4 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(10, 25, 47, 0.85) 0%, rgba(5, 15, 30, 0.9) 100%)',
              border: '1px solid rgba(255,255,255,0.07)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            }}
          >
            {/* Background glow */}
            <div
              className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none"
              style={{ background: stat.color }}
            />

            <div className="flex items-center justify-between mb-3">
              <div
                className="p-2 rounded-lg"
                style={{ background: stat.color + '18', border: `1px solid ${stat.color}25` }}
              >
                <Icon size={14} style={{ color: stat.color }} />
              </div>
              {stat.up !== null && (
                <span className={`text-xs font-medium ${stat.up ? 'text-green-400' : 'text-red-400'}`}>
                  {stat.change}
                </span>
              )}
              {stat.up === null && (
                <span className="text-xs text-gray-500">{stat.change}</span>
              )}
            </div>

            <div className="text-white text-xl font-bold font-mono mb-0.5" style={{ textShadow: `0 0 20px ${stat.color}40` }}>
              {stat.value}
            </div>
            <div className="text-gray-400 text-xs">{stat.label}</div>
            <div className="text-gray-600 text-xs mt-0.5">{stat.desc}</div>
          </motion.div>
        );
      })}
    </div>
  );
}
