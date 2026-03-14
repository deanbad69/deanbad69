'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { CAPITAL_FLOWS } from '@/lib/mockData';

export default function CapitalFlowIndicator() {
  const maxFlow = Math.max(...CAPITAL_FLOWS.map(f => Math.abs(f.flow)));

  return (
    <GlassCard className="p-4" delay={0.2}>
      <div className="flex items-center gap-2 mb-4">
        <Activity size={15} className="text-green-400" />
        <h2 className="text-white text-sm font-semibold">Capital Flow Indicator</h2>
        <span className="ml-auto text-gray-600 text-xs">24h flows</span>
      </div>

      <div className="space-y-3">
        {CAPITAL_FLOWS.map((flow, i) => (
          <motion.div
            key={flow.asset}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.07 }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: flow.color, boxShadow: `0 0 6px ${flow.color}` }}
                />
                <span className="text-gray-300 text-xs font-medium">{flow.asset}</span>
                <span className="text-gray-600 text-xs font-mono">({flow.symbol})</span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className={`flex items-center gap-0.5 ${flow.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {flow.change >= 0
                    ? <ArrowUpRight size={12} />
                    : <ArrowDownRight size={12} />
                  }
                  <span className="text-xs font-medium font-mono">
                    {flow.change >= 0 ? '+' : ''}{flow.change.toFixed(1)}%
                  </span>
                </div>
                <span className="text-white text-xs font-bold font-mono w-8 text-right">{flow.flow}%</span>
              </div>
            </div>

            {/* Flow bar */}
            <div className="relative h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(flow.flow / maxFlow) * 100}%` }}
                transition={{ delay: 0.3 + i * 0.07, duration: 1, ease: 'easeOut' }}
                className="absolute left-0 top-0 h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${flow.color}, ${flow.color}88)`,
                  boxShadow: `0 0 8px ${flow.color}60`,
                }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t grid grid-cols-2 gap-2" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-1 rounded-full" style={{ background: 'linear-gradient(90deg, #00ff88, #00ff8840)' }} />
          <span className="text-gray-600 text-xs">Strong Inflow</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-1 rounded-full" style={{ background: 'linear-gradient(90deg, #ff4444, #ff444440)' }} />
          <span className="text-gray-600 text-xs">Strong Outflow</span>
        </div>
      </div>
    </GlassCard>
  );
}
