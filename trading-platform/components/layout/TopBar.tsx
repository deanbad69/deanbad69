'use client';

import { useState, useEffect, useCallback } from 'react';
import { Bell, Search, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TICKER_SYMBOLS = [
  { symbol: 'XAUUSD', label: 'XAUUSD', isForex: false },
  { symbol: 'BTCUSD', label: 'BTC/USD', isForex: false },
  { symbol: 'US30',   label: 'US30',    isForex: false },
  { symbol: 'US100',  label: 'US100',   isForex: false },
  { symbol: 'EURUSD', label: 'EUR/USD', isForex: true  },
  { symbol: 'GBPUSD', label: 'GBP/USD', isForex: true  },
  { symbol: 'DXY',    label: 'DXY',     isForex: false },
  { symbol: 'WTIUSD', label: 'WTI',     isForex: false },
  { symbol: 'SPX500', label: 'SPX',     isForex: false },
];

interface TickerItem {
  symbol: string;
  label: string;
  price: string;
  change: string;
  up: boolean;
  isForex: boolean;
}

function formatPrice(price: number, isForex: boolean): string {
  if (isForex) return price.toFixed(4);
  if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return price.toFixed(2);
}

const REFRESH_INTERVAL = 30_000; // 30 seconds

export default function TopBar() {
  const [currentTime, setCurrentTime] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [tickerItems, setTickerItems] = useState<TickerItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPrices = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const symbols = TICKER_SYMBOLS.map(t => t.symbol).join(',');
      const res = await fetch(`/api/market-data?symbols=${symbols}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('fetch failed');
      const json = await res.json();
      if (!json.success) throw new Error('bad response');

      const items: TickerItem[] = TICKER_SYMBOLS.map(t => {
        const d = json.data[t.symbol];
        if (!d) return null;
        return {
          symbol: t.symbol,
          label: t.label,
          price: formatPrice(d.price, t.isForex),
          change: `${d.changePct >= 0 ? '+' : ''}${d.changePct.toFixed(2)}%`,
          up: d.changePct >= 0,
          isForex: t.isForex,
        };
      }).filter(Boolean) as TickerItem[];

      setTickerItems(items);
      setIsLive(json.source === 'yahoo_finance');
      setLastUpdated(new Date());
    } catch {
      // keep previous data
      setIsLive(false);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Clock
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().split(' ').slice(0, 5).join(' ') + ' UTC');
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Live price fetch + auto-refresh
  useEffect(() => {
    fetchPrices();
    const id = setInterval(fetchPrices, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [fetchPrices]);

  const handleRefresh = () => {
    if (!isRefreshing) fetchPrices();
  };

  const displayItems = tickerItems.length > 0 ? tickerItems : TICKER_SYMBOLS.map(t => ({
    symbol: t.symbol,
    label: t.label,
    price: '—',
    change: '—',
    up: true,
    isForex: t.isForex,
  }));

  return (
    <div className="flex flex-col shrink-0" style={{ borderBottom: '1px solid rgba(0,255,136,0.1)' }}>
      {/* Ticker tape */}
      <div
        className="overflow-hidden py-1.5"
        style={{ background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(0,255,136,0.08)' }}
      >
        <div className="flex gap-8 ticker-tape whitespace-nowrap px-4">
          {[...displayItems, ...displayItems].map((item, i) => (
            <span key={i} className="flex items-center gap-2 text-xs shrink-0">
              <span className="text-gray-400 font-mono">{item.label}</span>
              <motion.span
                key={item.price}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                className="text-white font-mono font-medium"
              >
                {item.price}
              </motion.span>
              <span className={`font-mono ${item.change === '—' ? 'text-gray-600' : item.up ? 'text-green-400' : 'text-red-400'}`}>
                {item.change}
              </span>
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
            {isLive
              ? <Wifi size={13} className="text-green-400" />
              : <WifiOff size={13} className="text-yellow-500" />
            }
            <span className={`text-xs font-medium ${isLive ? 'text-green-400' : 'text-yellow-500'}`}>
              {isLive ? 'Live' : 'Delayed'}
            </span>
          </div>
          <span className="text-gray-500 text-xs font-mono">{currentTime}</span>
          {lastUpdated && (
            <span className="hidden lg:block text-gray-600 text-xs font-mono">
              Updated {lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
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
            title="Refresh prices"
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
