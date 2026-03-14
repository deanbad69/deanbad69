export interface MarketSession {
  name: string;
  timezone: string;
  openHour: number;  // UTC hour
  openMin: number;
  closeHour: number;
  closeMin: number;
  color: string;
  flag: string;
}

export interface MacroCard {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number;
  analysis: string;
  drivers: string[];
  category: 'commodity' | 'index' | 'forex' | 'crypto';
}

export interface MarketBriefing {
  id: string;
  title: string;
  summary: string;
  category: 'commodity' | 'forex' | 'rates' | 'crypto' | 'macro';
  sentiment: 'positive' | 'negative' | 'neutral';
  timestamp: string;
}

export interface CapitalFlow {
  asset: string;
  symbol: string;
  flow: number;      // -100 to 100
  change: number;
  color: string;
}

export interface EconomicEvent {
  time: string;
  currency: string;
  event: string;
  importance: 'low' | 'medium' | 'high';
  actual: string | null;
  forecast: string;
  previous: string;
}

export interface TradeJournalEntry {
  id: string;
  date: string;
  symbol: string;
  direction: 'Long' | 'Short';
  entry: number;
  exit: number | null;
  stopLoss: number;
  takeProfit: number;
  size: number;
  pnl: number | null;
  status: 'open' | 'closed' | 'cancelled';
  notes: string;
  setup: string;
  emotions: string;
  rating: number;
  tags: string[];
}

export interface TradeIdea {
  id: string;
  symbol: string;
  direction: 'Long' | 'Short';
  entry: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: number;
  confidence: number;
  reasoning: string;
  timeframe: string;
  catalysts: string[];
  generatedAt: string;
}

export interface BacktestResult {
  strategy: string;
  symbol: string;
  timeframe: string;
  period: string;
  totalTrades: number;
  winRate: number;
  avgRR: number;
  totalPnL: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
  equity: { date: string; value: number }[];
}
