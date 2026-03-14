'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, MessageCircle, ThumbsUp, TrendingUp, TrendingDown, Award, Send } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';

const POSTS = [
  {
    id: 1,
    user: 'AlphaTrader_Pro',
    avatar: 'AT',
    role: 'Elite Member',
    time: '2h ago',
    content: 'XAUUSD looking great for longs here. Price pulled back to the 4H 50 EMA and formed a bullish engulfing. Confluence with daily support. My target is $2,385. Risk 1%, RR 2.5:1.',
    likes: 47,
    comments: 12,
    symbol: 'XAUUSD',
    direction: 'Long',
    tags: ['Gold', 'Technical', 'Swing'],
  },
  {
    id: 2,
    user: 'MacroMaven',
    avatar: 'MM',
    role: 'Moderator',
    time: '4h ago',
    content: 'Fed minutes tonight could be the catalyst for the next big USD move. I\'m positioned short GBPUSD at resistance with tight stops. BOE has been clear about their dovish trajectory. DXY strength likely to continue.',
    likes: 89,
    comments: 23,
    symbol: 'GBPUSD',
    direction: 'Short',
    tags: ['GBPUSD', 'Macro', 'Fed', 'BOE'],
  },
  {
    id: 3,
    user: 'CryptoEdge',
    avatar: 'CE',
    role: 'Pro Trader',
    time: '6h ago',
    content: 'Bitcoin halving supply shock is real. On-chain data shows miners holding — not selling. ETF inflows from BlackRock and Fidelity still massive. This is different from 2021. Accumulating on dips to $65K.',
    likes: 134,
    comments: 41,
    symbol: 'BTCUSD',
    direction: 'Long',
    tags: ['Bitcoin', 'Halving', 'On-chain', 'ETF'],
  },
];

const LEADERBOARD = [
  { rank: 1, name: 'MacroMaven', pnl: '+$24,890', winRate: '71%', trades: 87, badge: '🥇' },
  { rank: 2, name: 'AlphaTrader_Pro', pnl: '+$18,340', winRate: '68%', trades: 65, badge: '🥈' },
  { rank: 3, name: 'CryptoEdge', pnl: '+$15,720', winRate: '64%', trades: 112, badge: '🥉' },
  { rank: 4, name: 'QuantFlow', pnl: '+$12,100', winRate: '59%', trades: 203, badge: '4' },
  { rank: 5, name: 'You (JohnDoe)', pnl: '+$7,280', winRate: '68%', trades: 38, badge: '5' },
];

export default function CommunityPage() {
  const [newPost, setNewPost] = useState('');
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());

  const toggleLike = (id: number) => {
    setLikedPosts(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="p-5 max-w-[1400px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Users size={20} className="text-green-400" />
        <div>
          <h1 className="text-white text-xl font-bold">Trading Community</h1>
          <p className="text-gray-500 text-sm">Share ideas, discuss markets, and learn from elite traders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Feed */}
        <div className="xl:col-span-2 space-y-4">
          {/* Post composer */}
          <GlassCard className="p-4" delay={0}>
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-black shrink-0" style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
                JD
              </div>
              <div className="flex-1">
                <textarea
                  value={newPost}
                  onChange={e => setNewPost(e.target.value)}
                  placeholder="Share a trade idea, market insight, or ask the community..."
                  rows={3}
                  className="w-full bg-transparent text-sm text-gray-300 outline-none resize-none placeholder-gray-600"
                />
                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  <div className="flex gap-2">
                    {['XAUUSD', 'US30', 'BTC'].map(s => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded cursor-pointer text-gray-500 hover:text-green-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>{s}</span>
                    ))}
                  </div>
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-black"
                    style={{ background: newPost ? 'linear-gradient(135deg, #00ff88, #00cc6a)' : 'rgba(255,255,255,0.1)', color: newPost ? '#000' : '#666' }}
                  >
                    <Send size={11} />
                    Post
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Posts */}
          {POSTS.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <GlassCard className="p-4" animate={false}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-black shrink-0" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                    {post.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white text-sm font-semibold">{post.user}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }}>{post.role}</span>
                      <span className="text-gray-600 text-xs ml-auto">{post.time}</span>
                    </div>

                    {/* Symbol badge */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold font-mono text-white">{post.symbol}</span>
                      <span className={`flex items-center gap-0.5 text-xs font-medium ${post.direction === 'Long' ? 'text-green-400' : 'text-red-400'}`}>
                        {post.direction === 'Long' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {post.direction}
                      </span>
                    </div>

                    <p className="text-gray-300 text-sm leading-relaxed mb-3">{post.content}</p>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {post.tags.map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 rounded-full text-gray-500" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleLike(post.id)}
                        className={`flex items-center gap-1.5 text-xs transition-colors ${likedPosts.has(post.id) ? 'text-green-400' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <ThumbsUp size={13} />
                        {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                      </button>
                      <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors">
                        <MessageCircle size={13} />
                        {post.comments}
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Leaderboard */}
        <div className="space-y-4">
          <GlassCard className="p-4" delay={0.1}>
            <div className="flex items-center gap-2 mb-4">
              <Award size={15} className="text-yellow-400" />
              <h3 className="text-white text-sm font-semibold">Monthly Leaderboard</h3>
            </div>
            <div className="space-y-2.5">
              {LEADERBOARD.map((trader, i) => (
                <motion.div
                  key={trader.name}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg"
                  style={{
                    background: trader.name.includes('You') ? 'rgba(0,255,136,0.06)' : 'rgba(255,255,255,0.025)',
                    border: trader.name.includes('You') ? '1px solid rgba(0,255,136,0.15)' : '1px solid rgba(255,255,255,0.04)',
                  }}
                >
                  <span className="text-base w-6 text-center shrink-0">{trader.badge}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-xs font-semibold truncate">{trader.name}</div>
                    <div className="text-gray-500 text-xs">{trader.winRate} WR · {trader.trades} trades</div>
                  </div>
                  <span className="text-green-400 text-xs font-bold font-mono shrink-0">{trader.pnl}</span>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Active Discussions */}
          <GlassCard className="p-4" delay={0.15}>
            <h3 className="text-white text-sm font-semibold mb-3">Trending Topics</h3>
            <div className="space-y-2">
              {['#GoldBreakout', '#FOMCMinutes', '#BitcoinHalving', '#DXYStrength', '#NFPMiss'].map((topic, i) => (
                <div key={topic} className="flex items-center justify-between py-1">
                  <span className="text-green-400 text-sm cursor-pointer hover:text-green-300">{topic}</span>
                  <span className="text-gray-600 text-xs">{[247, 183, 412, 96, 178][i]} posts</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
