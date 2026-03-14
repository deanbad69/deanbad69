'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Award, Target, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import GlassCard from '@/components/ui/GlassCard';
import { BACKTEST_RESULTS, JOURNAL_ENTRIES } from '@/lib/mockData';

const PERFORMANCE_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: `May ${i + 1}`,
  pnl: Math.round((Math.random() - 0.4) * 800),
  cumulative: 0,
})).map((d, i, arr) => ({
  ...d,
  cumulative: arr.slice(0, i + 1).reduce((s, x) => s + x.pnl, 0),
}));

const SYMBOL_DISTRIBUTION = [
  { name: 'XAUUSD', value: 35, color: '#f59e0b' },
  { name: 'BTCUSD', value: 25, color: '#8b5cf6' },
  { name: 'US100', value: 20, color: '#3b82f6' },
  { name: 'GBPUSD', value: 12, color: '#00d4ff' },
  { name: 'Other', value: 8, color: '#94a3b8' },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    return (
      <div className="px-3 py-2 rounded-lg text-xs" style={{ background: '#0a1628', border: '1px solid rgba(0,255,136,0.2)' }}>
        <div className="text-gray-400 mb-1">{label}</div>
        <div className={`font-bold font-mono ${val >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {val >= 0 ? '+' : ''}${val.toLocaleString()}
        </div>
      </div>
    );
  }
  return null;
};

export default function ReportsPage() {
  const [activeBacktest, setActiveBacktest] = useState(0);
  const result = BACKTEST_RESULTS[activeBacktest];

  return (
    <div className="p-5 max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <BarChart3 size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">Performance Reports</h1>
          <p className="text-gray-500 text-sm">Analytics, backtesting insights, and AI trade ideas</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total P&L', value: '+$7,280', icon: TrendingUp, color: '#00ff88' },
          { label: 'Win Rate', value: '68.5%', icon: Target, color: '#00d4ff' },
          { label: 'Profit Factor', value: '2.34x', icon: Award, color: '#8b5cf6' },
          { label: 'Sharpe Ratio', value: '1.84', icon: Zap, color: '#f59e0b' },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-xl p-4"
              style={{ background: 'linear-gradient(135deg, rgba(10,25,47,0.85), rgba(5,15,30,0.9))', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} style={{ color: kpi.color }} />
                <span className="text-gray-500 text-xs">{kpi.label}</span>
              </div>
              <div className="text-2xl font-bold font-mono" style={{ color: kpi.color }}>{kpi.value}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Equity Curve */}
        <GlassCard className="p-4 xl:col-span-2" delay={0.1}>
          <h3 className="text-white text-sm font-semibold mb-4">Cumulative P&L</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={PERFORMANCE_DATA}>
              <defs>
                <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="cumulative" stroke="#00ff88" strokeWidth={2} fill="url(#pnlGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Symbol Distribution */}
        <GlassCard className="p-4" delay={0.15}>
          <h3 className="text-white text-sm font-semibold mb-4">Trade Distribution</h3>
          <div className="flex items-center justify-center mb-3">
            <PieChart width={160} height={160}>
              <Pie data={SYMBOL_DISTRIBUTION} cx={75} cy={75} innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {SYMBOL_DISTRIBUTION.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="none" />
                ))}
              </Pie>
            </PieChart>
          </div>
          <div className="space-y-2">
            {SYMBOL_DISTRIBUTION.map(s => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span className="text-gray-400 text-xs">{s.name}</span>
                </div>
                <span className="text-white text-xs font-bold">{s.value}%</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Daily P&L Bar Chart */}
      <GlassCard className="p-4" delay={0.2}>
        <h3 className="text-white text-sm font-semibold mb-4">Daily P&L</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={PERFORMANCE_DATA.slice(-20)}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
              {PERFORMANCE_DATA.slice(-20).map((entry, i) => (
                <Cell key={i} fill={entry.pnl >= 0 ? '#00ff8880' : '#ff444480'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Backtesting */}
      <GlassCard className="p-4" delay={0.25}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white text-sm font-semibold">Backtesting Insights</h3>
          <div className="flex gap-2">
            {BACKTEST_RESULTS.map((r, i) => (
              <button
                key={i}
                onClick={() => setActiveBacktest(i)}
                className="text-xs px-2.5 py-1 rounded-lg transition-all"
                style={
                  activeBacktest === i
                    ? { background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }
                    : { color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }
                }
              >
                {r.strategy}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-4">
          {[
            { label: 'Symbol', value: result.symbol },
            { label: 'Timeframe', value: result.timeframe },
            { label: 'Trades', value: result.totalTrades.toString() },
            { label: 'Win Rate', value: `${result.winRate}%`, color: '#00ff88' },
            { label: 'Avg R:R', value: `${result.avgRR}:1`, color: '#00d4ff' },
            { label: 'Max DD', value: `${result.maxDrawdown}%`, color: '#ff4444' },
            { label: 'Profit Factor', value: result.profitFactor.toString(), color: '#8b5cf6' },
          ].map(m => (
            <div key={m.label} className="rounded-lg p-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="text-gray-500 text-xs mb-1">{m.label}</div>
              <div className="font-bold text-sm font-mono" style={{ color: m.color || '#e2e8f0' }}>{m.value}</div>
            </div>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={result.equity.slice(-50)}>
            <defs>
              <linearGradient id="btGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 9 }} tickLine={false} axisLine={false} interval={9} />
            <YAxis tick={{ fill: '#475569', fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip />
            <Area type="monotone" dataKey="value" stroke="#00d4ff" strokeWidth={2} fill="url(#btGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>
    </div>
  );
}
