'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, RefreshCw, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TICKER_DATA = [
  { symbol: 'XAUUSD', price: '2,347.85', change: '+0.79%', up: true },
  { symbol: 'BTC/USD', price: '67,843', change: '+3.33%', up: true },
  { symbol: 'US30', price: '39,842', change: '-0.31%', up: false },
  { symbol: 'US100', price: '17,923', change: '+1.21%', up: true },
  { symbol: 'EUR/USD', price: '1.0842', change: '+0.17%', up: true },
  { symbol: 'GBP/USD', price: '1.2718', change: '-0.33%', up: false },
  { symbol: 'DXY', price: '104.32', change: '-0.21%', up: false },
  { symbol: 'WTI', price: '82.15', change: '-1.82%', up: false },
  { symbol: 'SPX', price: '5,180', change: '+0.54%', up: true },
];

export default function TopBar() {
  const [currentTime, setCurrentTime] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notifications, setNotifications] = useState(3);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().split(' ').slice(0, 5).join(' ') + ' UTC');
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="flex flex-col shrink-0" style={{ borderBottom: '1px solid rgba(0,255,136,0.1)' }}>
      {/* Ticker tape */}
      <div
        className="overflow-hidden py-1.5"
        style={{ background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(0,255,136,0.08)' }}
      >
        <div className="flex gap-8 ticker-tape whitespace-nowrap px-4">
          {[...TICKER_DATA, ...TICKER_DATA].map((item, i) => (
            <span key={i} className="flex items-center gap-2 text-xs shrink-0">
              <span className="text-gray-400 font-mono">{item.symbol}</span>
              <span className="text-white font-mono font-medium">{item.price}</span>
              <span className={`font-mono ${item.up ? 'text-green-400' : 'text-red-400'}`}>{item.change}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ background: 'rgba(5, 12, 22, 0.9)', backdropFilter: 'blur(10px)' }}
      >
        {/* Left: Time & Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Wifi size={13} className="text-green-400" />
            <span className="text-green-400 text-xs font-medium">Live</span>
          </div>
          <span className="text-gray-500 text-xs font-mono">{currentTime}</span>
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md" style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.15)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-green" />
            <span className="text-green-400 text-xs font-medium">AI Engine Active</span>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Search size={13} className="text-gray-400" />
            <input
              placeholder="Search markets..."
              className="bg-transparent text-xs text-gray-300 outline-none placeholder-gray-600 w-36"
            />
            <span className="text-gray-600 text-xs font-mono">⌘K</span>
          </div>

          {/* Refresh */}
          <motion.button
            onClick={handleRefresh}
            whileTap={{ scale: 0.9 }}
            className="p-1.5 rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <RefreshCw size={14} className={`text-gray-400 ${isRefreshing ? 'animate-spin text-green-400' : ''}`} />
          </motion.button>

          {/* Notifications */}
          <button
            className="relative p-1.5 rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            onClick={() => setNotifications(0)}
          >
            <Bell size={14} className="text-gray-400" />
            <AnimatePresence>
              {notifications > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-black text-xs flex items-center justify-center font-bold"
                  style={{ background: '#00ff88', fontSize: '9px' }}
                >
                  {notifications}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </div>
  );
}
