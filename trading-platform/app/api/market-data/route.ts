import { NextResponse } from 'next/server';

/**
 * GET /api/market-data
 * Returns real-time market prices via Yahoo Finance (free, no API key required).
 * Falls back to mock data with noise if Yahoo Finance is unavailable.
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

// Yahoo Finance symbol mapping
const YAHOO_SYMBOL_MAP: Record<string, string> = {
  XAUUSD: 'GC=F',
  WTIUSD: 'CL=F',
  US30:   '^DJI',
  US100:  '^NDX',
  SPX500: '^GSPC',
  GBPUSD: 'GBPUSD=X',
  EURUSD: 'EURUSD=X',
  USDJPY: 'USDJPY=X',
  USDCHF: 'USDCHF=X',
  AUDUSD: 'AUDUSD=X',
  DXY:    'DX-Y.NYB',
  BTCUSD: 'BTC-USD',
};

async function fetchYahooFinanceBatch(
  symbols: string[]
): Promise<Record<string, { price: number; change: number; changePct: number }>> {
  const yahooSymbols = symbols.map(s => YAHOO_SYMBOL_MAP[s]).filter(Boolean);
  if (yahooSymbols.length === 0) return {};

  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(yahooSymbols.join(','))}`;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return {};

    const json = await res.json();
    const results: Array<{
      symbol: string;
      regularMarketPrice: number;
      regularMarketChange: number;
      regularMarketChangePercent: number;
    }> = json?.quoteResponse?.result ?? [];

    // Build reverse lookup: yahoo symbol -> our symbol
    const reverseMap: Record<string, string> = {};
    for (const [ourSymbol, yahooSymbol] of Object.entries(YAHOO_SYMBOL_MAP)) {
      reverseMap[yahooSymbol] = ourSymbol;
    }

    const data: Record<string, { price: number; change: number; changePct: number }> = {};
    for (const quote of results) {
      const ourSymbol = reverseMap[quote.symbol];
      if (ourSymbol && quote.regularMarketPrice) {
        data[ourSymbol] = {
          price: quote.regularMarketPrice,
          change: quote.regularMarketChange ?? 0,
          changePct: quote.regularMarketChangePercent ?? 0,
        };
      }
    }
    return data;
  } catch {
    return {};
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbols = searchParams.get('symbols')?.split(',') ?? Object.keys(MOCK_PRICES);
  const upperSymbols = symbols.map(s => s.toUpperCase());

  // Fetch all symbols in one Yahoo Finance batch request
  const liveData = await fetchYahooFinanceBatch(upperSymbols);
  const source = Object.keys(liveData).length > 0 ? 'yahoo_finance' : 'mock';

  const data: Record<string, unknown> = {};
  for (const symbol of upperSymbols) {
    const base = MOCK_PRICES[symbol];
    if (!base) continue;

    const live = liveData[symbol];
    if (live) {
      data[symbol] = { ...base, ...live, timestamp: new Date().toISOString() };
    } else {
      // Fallback: mock with tiny noise so it at least moves
      const noise = (Math.random() - 0.5) * 0.001 * base.price;
      data[symbol] = {
        ...base,
        price: parseFloat((base.price + noise).toFixed(base.price > 100 ? 2 : 4)),
        timestamp: new Date().toISOString(),
      };
    }
  }

  return NextResponse.json({ success: true, data, source, timestamp: new Date().toISOString() });
}
