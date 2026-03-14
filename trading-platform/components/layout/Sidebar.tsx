'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BarChart3,
  Calendar,
  Globe2,
  Brain,
  BookOpen,
  Users,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Zap,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/macro-desk', label: 'Macro Desk', icon: Globe2 },
  { href: '/psychology', label: 'Psychology', icon: Brain },
  { href: '/journal', label: 'Journal', icon: BookOpen },
  { href: '/community', label: 'Community', icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 220 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen shrink-0 overflow-hidden"
      style={{
        background: 'rgba(5, 10, 20, 0.97)',
        borderRight: '1px solid rgba(0, 255, 136, 0.1)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'rgba(0,255,136,0.1)' }}>
        <div className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0" style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)', boxShadow: '0 0 20px #00ff8860' }}>
          <Zap size={18} className="text-black" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-white font-bold text-base leading-none">AlphaDesk</div>
            <div className="text-xs mt-0.5" style={{ color: '#00ff88' }}>AI Trading Intel</div>
          </motion.div>
        )}
      </div>

      {/* Market Status Badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center gap-2" style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <span className="w-2 h-2 rounded-full bg-green-400 pulse-green shrink-0" style={{ boxShadow: '0 0 8px #00ff88' }} />
          <span className="text-xs text-green-400 font-medium">Markets Open</span>
          <TrendingUp size={12} className="text-green-400 ml-auto" />
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 3 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 relative group ${
                  isActive ? 'text-black' : 'text-gray-400 hover:text-white'
                }`}
                style={
                  isActive
                    ? { background: 'linear-gradient(90deg, #00ff88, #00cc6a)', boxShadow: '0 0 15px #00ff8840' }
                    : { background: 'transparent' }
                }
              >
                {!isActive && (
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,255,136,0.05)' }} />
                )}
                <Icon size={18} className={`shrink-0 ${isActive ? 'text-black' : ''}`} />
                {!collapsed && (
                  <span className={`text-sm font-medium ${isActive ? 'text-black' : ''}`}>{item.label}</span>
                )}
                {isActive && !collapsed && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-black/40" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-2 border-t space-y-1" style={{ borderColor: 'rgba(0,255,136,0.1)' }}>
        <Link href="/settings">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-all hover:bg-white/5">
            <Settings size={18} className="shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Settings</span>}
          </div>
        </Link>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all hover:bg-white/5">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black" style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
              JD
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-gray-900" />
          </div>
          {!collapsed && (
            <div>
              <div className="text-white text-xs font-medium">John Doe</div>
              <div className="text-gray-500 text-xs">Pro Trader</div>
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all hover:scale-110"
        style={{ background: '#0a1628', border: '1px solid rgba(0,255,136,0.3)', boxShadow: '0 0 10px #00ff8830' }}
      >
        {collapsed
          ? <ChevronRight size={12} className="text-green-400" />
          : <ChevronLeft size={12} className="text-green-400" />
        }
      </button>
    </motion.aside>
  );
}
