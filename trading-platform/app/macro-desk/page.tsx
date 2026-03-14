import MacroDesk from '@/components/dashboard/MacroDesk';
import MarketBriefing from '@/components/dashboard/MarketBriefing';
import CapitalFlowIndicator from '@/components/dashboard/CapitalFlowIndicator';
import { Globe2 } from 'lucide-react';

export default function MacroDeskPage() {
  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Globe2 size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">AI Macro Desk</h1>
          <p className="text-gray-500 text-sm">Deep-dive macro analysis powered by AI — updated continuously</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <MacroDesk />
        </div>
        <div className="space-y-5">
          <CapitalFlowIndicator />
          <MarketBriefing />
        </div>
      </div>
    </div>
  );
}
