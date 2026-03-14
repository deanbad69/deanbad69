import { NextResponse } from 'next/server';

/**
 * GET /api/news
 * Fetches financial news from NewsAPI or FRED
 * Production: connect to NewsAPI.org or Benzinga
 * Development: returns curated mock news
 */

const MOCK_NEWS = [
  {
    id: '1',
    headline: 'Fed Officials Signal Caution on Rate Cuts Amid Sticky Inflation',
    summary: 'Multiple Federal Reserve officials pushed back on market expectations for aggressive rate cuts, citing persistent services inflation and a strong labor market. Markets now price only 2 cuts for 2024.',
    source: 'Reuters',
    category: 'rates',
    sentiment: 'hawkish',
    impact: 'high',
    symbols: ['USD', 'XAUUSD', 'US30'],
    publishedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    url: '#',
  },
  {
    id: '2',
    headline: 'US Non-Farm Payrolls Miss at 175K vs 243K Expected',
    summary: 'The US economy added fewer jobs than expected in April, with the unemployment rate ticking up to 3.9%. Wage growth also moderated, suggesting the labor market is gradually cooling.',
    source: 'Bloomberg',
    category: 'macro',
    sentiment: 'dovish',
    impact: 'high',
    symbols: ['USD', 'XAUUSD', 'EURUSD', 'GBPUSD'],
    publishedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    url: '#',
  },
  {
    id: '3',
    headline: 'Bitcoin ETF Inflows Hit $487M in Single Day as Halving Effects Emerge',
    summary: 'BlackRock and Fidelity Bitcoin spot ETFs saw combined daily inflows of $487 million, the highest since launch. Total ETF AUM now exceeds $58 billion, surpassing gold ETFs in the US.',
    source: 'CoinDesk',
    category: 'crypto',
    sentiment: 'bullish',
    impact: 'high',
    symbols: ['BTCUSD', 'ETHUSD'],
    publishedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    url: '#',
  },
  {
    id: '4',
    headline: 'BOE Holds Rates at 5.25%, Signals June Cut Possible',
    summary: 'The Bank of England maintained its benchmark rate but two members voted for an immediate cut, signaling the MPC is moving toward easing. Governor Bailey hinted at a June decision pending inflation data.',
    source: 'FT',
    category: 'rates',
    sentiment: 'dovish',
    impact: 'high',
    symbols: ['GBPUSD', 'GBPJPY', 'EURGBP'],
    publishedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
    url: '#',
  },
  {
    id: '5',
    headline: 'Gold Central Bank Buying Hits Record in Q1 2024',
    summary: 'Central banks globally purchased 290 tonnes of gold in Q1 2024, the highest quarterly figure on record. China, Poland, and Turkey were the largest buyers, diversifying away from USD reserves.',
    source: 'World Gold Council',
    category: 'commodity',
    sentiment: 'bullish',
    impact: 'medium',
    symbols: ['XAUUSD'],
    publishedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    url: '#',
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const symbol = searchParams.get('symbol');
  const limit = parseInt(searchParams.get('limit') ?? '10');

  let news = MOCK_NEWS;

  if (category) {
    news = news.filter(n => n.category === category);
  }

  if (symbol) {
    news = news.filter(n => n.symbols.includes(symbol.toUpperCase()));
  }

  const apiKey = process.env.NEWS_API_KEY;
  if (apiKey) {
    try {
      const query = symbol ? symbol : category === 'crypto' ? 'bitcoin crypto' : 'forex gold markets fed economy';
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=${limit}&apiKey=${apiKey}`;
      const res = await fetch(url, { next: { revalidate: 300 } }); // cache 5 min
      const json = await res.json();

      if (json.status === 'ok' && json.articles?.length) {
        const articles = json.articles.map((a: { title: string; description: string; source: { name: string }; publishedAt: string; url: string }, i: number) => ({
          id: String(i + 1),
          headline: a.title,
          summary: a.description ?? '',
          source: a.source?.name ?? 'Unknown',
          category: category ?? 'macro',
          sentiment: 'neutral',
          impact: 'medium',
          symbols: symbol ? [symbol] : [],
          publishedAt: a.publishedAt,
          url: a.url,
        }));

        return NextResponse.json({ success: true, count: articles.length, articles, source: 'newsapi', timestamp: new Date().toISOString() });
      }
    } catch { /* fall through to mock */ }
  }

  return NextResponse.json({
    success: true,
    count: news.slice(0, limit).length,
    articles: news.slice(0, limit),
    source: 'mock',
    timestamp: new Date().toISOString(),
  });
}
