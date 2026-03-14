import MarketSessions from '@/components/dashboard/MarketSessions';
import MacroDesk from '@/components/dashboard/MacroDesk';
import MarketBriefing from '@/components/dashboard/MarketBriefing';
import CapitalFlowIndicator from '@/components/dashboard/CapitalFlowIndicator';
import EconomicCalendar from '@/components/dashboard/EconomicCalendar';
import DashboardStats from '@/components/dashboard/DashboardStats';

export default function DashboardPage() {
  return (
    <div className="p-5 space-y-5 max-w-[1600px] mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold">Trading Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">AI-powered macro intelligence — real-time market analysis</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <span className="w-2 h-2 rounded-full bg-green-400" style={{ boxShadow: '0 0 8px #00ff88' }} />
          <span className="text-green-400 text-xs font-medium">All Systems Operational</span>
        </div>
      </div>

      {/* Stats Row */}
      <DashboardStats />

      {/* Market Sessions */}
      <MarketSessions />

      {/* Main Grid: Macro Desk + Right Column */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          <MacroDesk />
          <EconomicCalendar />
        </div>
        <div className="space-y-5">
          <MarketBriefing />
          <CapitalFlowIndicator />
        </div>
      </div>
    </div>
  );
}
