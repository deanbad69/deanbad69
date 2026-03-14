'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe2, Filter } from 'lucide-react';
import MacroDeskCard from './MacroDeskCard';
import { MACRO_CARDS } from '@/lib/mockData';

const FILTERS = ['All', 'Commodity', 'Index', 'Forex', 'Crypto'];

export default function MacroDesk() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = MACRO_CARDS.filter(card =>
    activeFilter === 'All' || card.category.toLowerCase() === activeFilter.toLowerCase()
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe2 size={16} className="text-green-400" />
          <h2 className="text-white font-semibold">AI Macro Desk</h2>
          <span className="text-gray-600 text-xs ml-1">— click cards for full analysis</span>
        </div>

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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((card, i) => (
          <MacroDeskCard key={card.symbol} card={card} index={i} />
        ))}
      </div>
    </div>
  );
}
