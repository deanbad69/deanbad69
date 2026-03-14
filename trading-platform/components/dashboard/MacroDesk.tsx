'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Globe2, Filter, RefreshCw } from 'lucide-react';
import MacroDeskCard from './MacroDeskCard';
import { MACRO_CARDS } from '@/lib/mockData';
import type { MacroCard } from '@/lib/types';

const FILTERS = ['All', 'Commodity', 'Index', 'Forex', 'Crypto'];
const SYMBOLS = MACRO_CARDS.map(c => c.symbol).join(',');
const REFRESH_INTERVAL = 30_000;

export default function MacroDesk() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [liveCards, setLiveCards] = useState<MacroCard[]>(MACRO_CARDS);
  const [isLoading, setIsLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchLivePrices = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/market-data?symbols=${SYMBOLS}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('fetch failed');
      const json = await res.json();
      if (!json.success) throw new Error('bad response');

      setLiveCards(MACRO_CARDS.map(card => {
        const d = json.data[card.symbol];
        if (!d) return card;
        return { ...card, price: d.price, change: d.change, changePct: d.changePct };
      }));

      setIsLive(json.source === 'yahoo_finance');
      const now = new Date();
      setLastUpdated(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch {
      // keep current data
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLivePrices();
    const id = setInterval(fetchLivePrices, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [fetchLivePrices]);

  const filtered = liveCards.filter(card =>
    activeFilter === 'All' || card.category.toLowerCase() === activeFilter.toLowerCase()
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe2 size={16} className="text-green-400" />
          <h2 className="text-white font-semibold">AI Macro Desk</h2>
          <span className="text-gray-600 text-xs ml-1">— click cards for full analysis</span>
          {lastUpdated && (
            <span className="flex items-center gap-1 text-xs ml-2">
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-green-400' : 'bg-yellow-500'}`} />
              <span className={isLive ? 'text-green-500' : 'text-yellow-500'}>
                {isLive ? 'Live' : 'Delayed'} · {lastUpdated}
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchLivePrices()}
            disabled={isLoading}
            className="p-1.5 rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            title="Refresh prices"
          >
            <RefreshCw size={12} className={`text-gray-400 ${isLoading ? 'animate-spin text-green-400' : ''}`} />
          </button>

          <div className="flex items-center gap-1.5">
            <Filter size={12} className="text-gray-500" />
            <div className="flex gap-1">
              {FILTERS.map(f => (
                <motion.button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  whileTap={{ scale: 0.95 }}
                  className="text-xs px-2.5 py-1 rounded-lg transition-all font-medium"
                  style={
                    activeFilter === f
                      ? { background: 'linear-gradient(135deg, #00ff88, #00cc6a)', color: '#000', boxShadow: '0 0 10px #00ff8840' }
                      : { background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }
                  }
                >
                  {f}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((card, i) => (
          <MacroDeskCard key={card.symbol} card={card} index={i} />
        ))}
      </div>
    </div>
  );
}
