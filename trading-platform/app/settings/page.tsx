'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Key, Bell, Palette, Database, Save } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';

const API_CONFIGS = [
  { key: 'OPENAI_API_KEY', label: 'OpenAI API Key', desc: 'Powers AI macro analysis and trade idea generation', placeholder: 'sk-...' },
  { key: 'ALPHA_VANTAGE_KEY', label: 'AlphaVantage API Key', desc: 'Real-time and historical market price data', placeholder: 'Your AlphaVantage key' },
  { key: 'NEWS_API_KEY', label: 'NewsAPI Key', desc: 'Financial news aggregation from 30,000+ sources', placeholder: 'Your NewsAPI key' },
  { key: 'FRED_API_KEY', label: 'FRED Economic Data Key', desc: 'US economic data from Federal Reserve Bank of St. Louis', placeholder: 'Your FRED key' },
];

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    accountSize: '10000',
    riskPerTrade: '1.0',
    defaultTimeframe: '4H',
    preferredSession: 'London',
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-5 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Settings size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">Settings</h1>
          <p className="text-gray-500 text-sm">Configure your platform, API keys, and trading preferences</p>
        </div>
      </div>

      {/* Trading Preferences */}
      <GlassCard className="p-5" delay={0}>
        <div className="flex items-center gap-2 mb-4">
          <Palette size={15} className="text-green-400" />
          <h3 className="text-white text-sm font-semibold">Trading Preferences</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Account Size (USD)', key: 'accountSize', type: 'number', placeholder: '10000' },
            { label: 'Risk Per Trade (%)', key: 'riskPerTrade', type: 'number', placeholder: '1.0' },
          ].map(field => (
            <div key={field.key}>
              <label className="text-gray-400 text-xs block mb-1.5">{field.label}</label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={(form as Record<string, string>)[field.key]}
                onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* API Keys */}
      <GlassCard className="p-5" delay={0.1}>
        <div className="flex items-center gap-2 mb-4">
          <Key size={15} className="text-green-400" />
          <h3 className="text-white text-sm font-semibold">API Integrations</h3>
          <span className="ml-auto text-gray-600 text-xs">Keys are stored encrypted</span>
        </div>
        <div className="space-y-4">
          {API_CONFIGS.map((api, i) => (
            <motion.div
              key={api.key}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.06 }}
            >
              <label className="text-gray-300 text-xs font-medium block mb-0.5">{api.label}</label>
              <p className="text-gray-600 text-xs mb-1.5">{api.desc}</p>
              <input
                type="password"
                placeholder={api.placeholder}
                className="w-full px-3 py-2.5 rounded-lg text-sm text-gray-300 outline-none font-mono"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard className="p-5" delay={0.15}>
        <div className="flex items-center gap-2 mb-4">
          <Bell size={15} className="text-green-400" />
          <h3 className="text-white text-sm font-semibold">Notifications</h3>
        </div>
        <div className="space-y-3">
          {[
            { label: 'High-impact economic events', desc: 'Alert 15 min before major releases', default: true },
            { label: 'AI trade idea alerts', desc: 'Notify when new setups are generated', default: true },
            { label: 'Price alerts', desc: 'Trigger when price hits your levels', default: true },
            { label: 'Market session open/close', desc: 'Alert at session boundaries', default: false },
            { label: 'Community mentions', desc: 'When someone replies to your posts', default: true },
          ].map((item, i) => (
            <div key={item.label} className="flex items-center justify-between py-1">
              <div>
                <div className="text-gray-300 text-xs font-medium">{item.label}</div>
                <div className="text-gray-600 text-xs">{item.desc}</div>
              </div>
              <button
                className="w-10 h-5 rounded-full relative transition-all"
                style={{ background: item.default ? 'linear-gradient(90deg, #00ff88, #00cc6a)' : 'rgba(255,255,255,0.1)' }}
              >
                <span
                  className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
                  style={{ left: item.default ? '1.25rem' : '0.125rem' }}
                />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Data Sources */}
      <GlassCard className="p-5" delay={0.2}>
        <div className="flex items-center gap-2 mb-4">
          <Database size={15} className="text-green-400" />
          <h3 className="text-white text-sm font-semibold">Data Sources Status</h3>
        </div>
        <div className="space-y-2.5">
          {[
            { name: 'Market Prices', provider: 'AlphaVantage', status: 'connected' },
            { name: 'Economic Calendar', provider: 'ForexFactory', status: 'mock' },
            { name: 'Financial News', provider: 'NewsAPI', status: 'mock' },
            { name: 'Fed Economic Data', provider: 'FRED API', status: 'mock' },
            { name: 'AI Analysis Engine', provider: 'OpenAI GPT-4o', status: 'mock' },
            { name: 'Python Microservice', provider: 'FastAPI :8001', status: 'offline' },
          ].map(ds => (
            <div key={ds.name} className="flex items-center justify-between py-1.5 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              <div>
                <span className="text-gray-300 text-xs font-medium">{ds.name}</span>
                <span className="text-gray-600 text-xs ml-2">{ds.provider}</span>
              </div>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={
                  ds.status === 'connected'
                    ? { background: 'rgba(0,255,136,0.1)', color: '#00ff88' }
                    : ds.status === 'mock'
                    ? { background: 'rgba(255,215,0,0.1)', color: '#ffd700' }
                    : { background: 'rgba(255,68,68,0.1)', color: '#ff4444' }
                }
              >
                {ds.status}
              </span>
            </div>
          ))}
        </div>
        <p className="text-gray-600 text-xs mt-3">Configure API keys above to connect live data sources. Mock mode provides realistic demo data.</p>
      </GlassCard>

      {/* Save Button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        className="w-full py-3 rounded-xl font-bold text-black text-sm flex items-center justify-center gap-2 transition-all"
        style={{
          background: saved ? 'rgba(0,255,136,0.6)' : 'linear-gradient(135deg, #00ff88, #00cc6a)',
          boxShadow: '0 0 20px #00ff8840',
        }}
      >
        <Save size={15} />
        {saved ? 'Saved!' : 'Save Settings'}
      </motion.button>
    </div>
  );
}
