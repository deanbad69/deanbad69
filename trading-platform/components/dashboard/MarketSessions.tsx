'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

interface Session {
  name: string;
  flag: string;
  color: string;
  openHour: number;
  openMin: number;
  closeHour: number;
  closeMin: number;
  openLocal: string;
  closeLocal: string;
  timezone: string;
}

const SESSIONS: Session[] = [
  {
    name: 'Sydney',
    flag: '🇦🇺',
    color: '#f59e0b',
    openHour: 22,
    openMin: 0,
    closeHour: 7,
    closeMin: 0,
    openLocal: '09:00 AEST',
    closeLocal: '18:00 AEST',
    timezone: 'UTC+11',
  },
  {
    name: 'Tokyo',
    flag: '🇯🇵',
    color: '#8b5cf6',
    openHour: 0,
    openMin: 0,
    closeHour: 9,
    closeMin: 0,
    openLocal: '09:00 JST',
    closeLocal: '18:00 JST',
    timezone: 'UTC+9',
  },
  {
    name: 'London',
    flag: '🇬🇧',
    color: '#3b82f6',
    openHour: 8,
    openMin: 0,
    closeHour: 17,
    closeMin: 0,
    openLocal: '08:00 GMT',
    closeLocal: '17:00 GMT',
    timezone: 'UTC+1',
  },
  {
    name: 'New York',
    flag: '🇺🇸',
    color: '#00ff88',
    openHour: 13,
    openMin: 30,
    closeHour: 22,
    closeMin: 0,
    openLocal: '09:30 ET',
    closeLocal: '16:00 ET',
    timezone: 'UTC-4',
  },
];

function isSessionOpen(session: Session, utcHour: number, utcMin: number): boolean {
  const currentMinutes = utcHour * 60 + utcMin;
  const openMinutes = session.openHour * 60 + session.openMin;
  const closeMinutes = session.closeHour * 60 + session.closeMin;

  if (openMinutes < closeMinutes) {
    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  } else {
    // Crosses midnight
    return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  }
}

function getCountdown(session: Session, utcHour: number, utcMin: number, utcSec: number): string {
  const currentSecs = utcHour * 3600 + utcMin * 60 + utcSec;
  const isOpen = isSessionOpen(session, utcHour, utcMin);

  const targetHour = isOpen ? session.closeHour : session.openHour;
  const targetMin = isOpen ? session.closeMin : session.openMin;
  const targetSecs = targetHour * 3600 + targetMin * 60;

  let diffSecs = targetSecs - currentSecs;
  if (diffSecs < 0) diffSecs += 86400;

  const h = Math.floor(diffSecs / 3600);
  const m = Math.floor((diffSecs % 3600) / 60);
  const s = diffSecs % 60;

  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MarketSessions() {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime({ h: now.getUTCHours(), m: now.getUTCMinutes(), s: now.getUTCSeconds() });
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GlassCard className="p-4" delay={0}>
      <div className="flex items-center gap-2 mb-4">
        <Clock size={15} className="text-green-400" />
        <h2 className="text-white text-sm font-semibold">Global Market Sessions</h2>
        <span className="ml-auto text-gray-500 text-xs font-mono">
          {String(time.h).padStart(2, '0')}:{String(time.m).padStart(2, '0')}:{String(time.s).padStart(2, '0')} UTC
        </span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SESSIONS.map((session, i) => {
          const open = isSessionOpen(session, time.h, time.m);
          const countdown = getCountdown(session, time.h, time.m, time.s);

          return (
            <motion.div
              key={session.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className="relative rounded-lg p-3 overflow-hidden"
              style={{
                background: open
                  ? `linear-gradient(135deg, ${session.color}15, ${session.color}05)`
                  : 'rgba(255,255,255,0.02)',
                border: `1px solid ${open ? session.color + '40' : 'rgba(255,255,255,0.06)'}`,
                boxShadow: open ? `0 0 15px ${session.color}20` : 'none',
              }}
            >
              {open && (
                <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2" style={{ background: session.color }} />
              )}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{session.flag}</span>
                  <span className="text-white text-xs font-semibold">{session.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      background: open ? session.color : '#444',
                      boxShadow: open ? `0 0 8px ${session.color}` : 'none',
                    }}
                  />
                  <span className="text-xs font-medium" style={{ color: open ? session.color : '#666' }}>
                    {open ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
              </div>

              <div className="text-gray-500 text-xs mb-2">{session.timezone}</div>

              <div className="font-mono text-lg font-bold" style={{ color: open ? session.color : '#555' }}>
                {countdown}
              </div>
              <div className="text-gray-600 text-xs mt-0.5">
                {open ? 'closes in' : 'opens in'}
              </div>

              <div className="mt-2 pt-2 border-t border-white/5 flex justify-between text-xs text-gray-600">
                <span>{session.openLocal}</span>
                <span>→</span>
                <span>{session.closeLocal}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
