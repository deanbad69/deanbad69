import { NextResponse } from 'next/server';

/**
 * GET /api/market-data
 * Returns real-time market prices.
 *
 * Production: connect to AlphaVantage or TradingView API
 * Development: returns enriched mock data
 */

const MOCK_PRICES: Record<string, { price: number; change: number; changePct: number; bid: number; ask: number; volume: number }> = {
  XAUUSD:  { price: 2347.85, change: 18.42,  changePct: 0.79,  bid: 2347.75, ask: 2347.95, volume: 142300 },
  US30:    { price: 39842.35, change: -124.18, changePct: -0.31, bid: 39840.00, ask: 39844.00, volume: 89200 },
  US100:   { price: 17923.14, change: 213.47, changePct: 1.21,  bid: 17922.50, ask: 17923.50, volume: 234100 },
  GBPUSD:  { price: 1.2718,  change: -0.0042, changePct: -0.33, bid: 1.27175, ask: 1.27185, volume: 78900 },
  EURUSD:  { price: 1.0842,  change: 0.0018,  changePct: 0.17,  bid: 1.08415, ask: 1.08425, volume: 112400 },
  BTCUSD:  { price: 67843.00, change: 2187.50, changePct: 3.33, bid: 67840.00, ask: 67846.00, volume: 18740 },
  USDJPY:  { price: 155.42,  change: 0.38,    changePct: 0.24,  bid: 155.415, ask: 155.425, volume: 89300 },
  USDCHF:  { price: 0.9124,  change: -0.0012, changePct: -0.13, bid: 0.91235, ask: 0.91245, volume: 34200 },
  AUDUSD:  { price: 0.6534,  change: 0.0021,  changePct: 0.32,  bid: 0.65335, ask: 0.65345, volume: 45600 },
  DXY:     { price: 104.32,  change: -0.22,   changePct: -0.21, bid: 104.31,  ask: 104.33,  volume: 0 },
  WTIUSD:  { price: 82.15,   change: -1.52,   changePct: -1.82, bid: 82.10,   ask: 82.20,   volume: 89700 },
  SPX500:  { price: 5180.24, change: 27.83,   changePct: 0.54,  bid: 5180.00, ask: 5180.50, volume: 1234000 },
};

// AlphaVantage symbol mapping (their format differs slightly)
const AV_SYMBOL_MAP: Record<string, string> = {
  XAUUSD: 'XAU',
  BTCUSD: 'BTC',
  GBPUSD: 'GBP',
  EURUSD: 'EUR',
  USDJPY: 'JPY',
  AUDUSD: 'AUD',
  US30: 'DJI',
  US100: 'NDX',
  SPX500: 'SPX',
};

async function fetchAlphaVantage(symbol: string): Promise<{ price: number; change: number; changePct: number } | null> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) return null;

  try {
    // Forex pair
    if (symbol.length === 6 && !symbol.includes('BTC')) {
      const from = symbol.slice(0, 3);
      const to = symbol.slice(3, 6);
      const url = `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${from}&to_currency=${to}&apikey=${apiKey}`;
      const res = await fetch(url, { next: { revalidate: 60 } });
      const json = await res.json();
      const rate = json['Realtime Currency Exchange Rate'];
      if (!rate) return null;
      const price = parseFloat(rate['5. Exchange Rate']);
      const prev = parseFloat(rate['8. Bid Price']) || price * 0.999;
      const change = price - prev;
      return { price, change, changePct: (change / prev) * 100 };
    }

    // Crypto
    if (symbol.includes('BTC') || symbol.includes('ETH')) {
      const crypto = symbol.replace('USD', '');
      const url = `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${crypto}&to_currency=USD&apikey=${apiKey}`;
      const res = await fetch(url, { next: { revalidate: 60 } });
      const json = await res.json();
      const rate = json['Realtime Currency Exchange Rate'];
      if (!rate) return null;
      const price = parseFloat(rate['5. Exchange Rate']);
      return { price, change: 0, changePct: 0 };
    }

    // Stock indices / commodities — use GLOBAL_QUOTE
    const avSymbol = AV_SYMBOL_MAP[symbol] ?? symbol;
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${avSymbol}&apikey=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    const json = await res.json();
    const quote = json['Global Quote'];
    if (!quote || !quote['05. price']) return null;
    return {
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePct: parseFloat(quote['10. change percent']),
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbols = searchParams.get('symbols')?.split(',') ?? Object.keys(MOCK_PRICES);

  const data: Record<string, unknown> = {};
  let source = 'mock';

  for (const symbol of symbols) {
    const upper = symbol.toUpperCase();
    const base = MOCK_PRICES[upper];
    if (!base) continue;

    // Try live data first
    const live = await fetchAlphaVantage(upper);
    if (live) {
      source = 'alphavantage';
      data[upper] = { ...base, ...live, timestamp: new Date().toISOString() };
    } else {
      // Fallback: mock with tiny noise
      const noise = (Math.random() - 0.5) * 0.001 * base.price;
      data[upper] = {
        ...base,
        price: parseFloat((base.price + noise).toFixed(base.price > 100 ? 2 : 4)),
        timestamp: new Date().toISOString(),
      };
    }
  }

  return NextResponse.json({ success: true, data, source, timestamp: new Date().toISOString() });
}
