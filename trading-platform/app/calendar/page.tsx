import EconomicCalendar from '@/components/dashboard/EconomicCalendar';
import { CalendarDays } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';

const WEEK_EVENTS = [
  { day: 'Monday', date: 'May 6', events: 3, highImpact: 1 },
  { day: 'Tuesday', date: 'May 7', events: 5, highImpact: 2 },
  { day: 'Wednesday', date: 'May 8', events: 4, highImpact: 1 },
  { day: 'Thursday', date: 'May 9', events: 7, highImpact: 3 },
  { day: 'Friday', date: 'May 10', events: 6, highImpact: 2 },
];

export default function CalendarPage() {
  return (
    <div className="p-5 max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <CalendarDays size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">Economic Calendar</h1>
          <p className="text-gray-500 text-sm">High-impact events, central bank decisions, and macro releases</p>
        </div>
      </div>

      {/* Weekly Overview */}
      <GlassCard className="p-4" delay={0}>
        <h3 className="text-white text-sm font-semibold mb-3">This Week&apos;s Overview</h3>
        <div className="grid grid-cols-5 gap-3">
          {WEEK_EVENTS.map((day, i) => (
            <div
              key={day.day}
              className="rounded-lg p-3 text-center"
              style={{
                background: i === 3 ? 'rgba(0,255,136,0.08)' : 'rgba(255,255,255,0.03)',
                border: i === 3 ? '1px solid rgba(0,255,136,0.2)' : '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <div className="text-gray-500 text-xs mb-1">{day.day}</div>
              <div className="text-white text-sm font-bold">{day.date}</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                <span className="text-gray-400 text-xs">{day.events} events</span>
              </div>
              {day.highImpact > 0 && (
                <div className="mt-1 flex items-center justify-center gap-1">
                  {Array.from({ length: day.highImpact }, (_, k) => (
                    <span key={k} className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Today's Events */}
      <EconomicCalendar />

      {/* Key themes */}
      <GlassCard className="p-4" delay={0.2}>
        <h3 className="text-white text-sm font-semibold mb-3">Key Macro Themes This Week</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { theme: 'Fed Policy', detail: 'FOMC minutes and multiple Fed speaker events could shift rate cut expectations', color: '#3b82f6' },
            { theme: 'UK Data', detail: 'BOE rate decision + UK GDP could move GBP significantly. Expect volatility.', color: '#f59e0b' },
            { theme: 'Jobs Market', detail: 'NFP miss last week still resonates. JOLTs and ADP will be in focus.', color: '#00ff88' },
          ].map(t => (
            <div key={t.theme} className="rounded-lg p-3" style={{ background: `${t.color}0a`, border: `1px solid ${t.color}20` }}>
              <div className="font-semibold text-sm mb-1" style={{ color: t.color }}>{t.theme}</div>
              <p className="text-gray-400 text-xs leading-relaxed">{t.detail}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
