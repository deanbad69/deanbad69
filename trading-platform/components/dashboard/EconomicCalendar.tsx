'use client';

import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { ECONOMIC_EVENTS } from '@/lib/mockData';

const IMPORTANCE_CONFIG = {
  high: { color: '#ff4444', label: 'HIGH', bg: 'rgba(255,68,68,0.1)' },
  medium: { color: '#ffd700', label: 'MED', bg: 'rgba(255,215,0,0.1)' },
  low: { color: '#94a3b8', label: 'LOW', bg: 'rgba(148,163,184,0.1)' },
};

const CURRENCY_COLORS: Record<string, string> = {
  USD: '#3b82f6',
  EUR: '#8b5cf6',
  GBP: '#f59e0b',
  JPY: '#ef4444',
  AUD: '#00d4ff',
};

export default function EconomicCalendar() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <GlassCard className="p-4" delay={0.25}>
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays size={15} className="text-green-400" />
        <h2 className="text-white text-sm font-semibold">Economic Calendar</h2>
        <span className="ml-auto text-gray-600 text-xs">{today}</span>
      </div>

      <div className="space-y-2">
        {ECONOMIC_EVENTS.map((event, i) => {
          const importance = IMPORTANCE_CONFIG[event.importance];
          const currencyColor = CURRENCY_COLORS[event.currency] || '#94a3b8';
          const hasActual = event.actual !== null;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 + i * 0.05 }}
              className="flex items-center gap-2.5 py-2 px-2.5 rounded-lg"
              style={{
                background: event.importance === 'high' ? 'rgba(255,68,68,0.04)' : 'rgba(255,255,255,0.02)',
                border: event.importance === 'high' ? '1px solid rgba(255,68,68,0.15)' : '1px solid rgba(255,255,255,0.04)',
              }}
            >
              {/* Time */}
              <span className="text-gray-400 text-xs font-mono w-10 shrink-0">{event.time}</span>

              {/* Importance */}
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded shrink-0 w-8 text-center"
                style={{ background: importance.bg, color: importance.color }}
              >
                {importance.label}
              </span>

              {/* Currency */}
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded shrink-0"
                style={{ background: currencyColor + '20', color: currencyColor }}
              >
                {event.currency}
              </span>

              {/* Event name */}
              <span className="text-gray-300 text-xs flex-1 truncate">{event.event}</span>

              {/* Data */}
              <div className="flex items-center gap-2 shrink-0">
                {hasActual ? (
                  <span className={`text-xs font-mono font-bold ${
                    event.actual && event.forecast && event.actual > event.forecast
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}>
                    {event.actual}
                  </span>
                ) : (
                  <span className="text-gray-600 text-xs font-mono">—</span>
                )}
                <span className="text-gray-600 text-xs font-mono">{event.forecast}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-gray-600">
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" /> High Impact</span>
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" /> Medium</span>
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" /> Low</span>
        <span className="ml-auto">Actual / Forecast</span>
      </div>
    </GlassCard>
  );
}
