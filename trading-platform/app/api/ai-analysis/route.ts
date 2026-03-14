import { NextResponse } from 'next/server';

/**
 * POST /api/ai-analysis
 * Sends market data to AI (OpenAI) for macro analysis.
 *
 * Body: { symbol: string, marketData: object, recentNews: string[] }
 * Returns: { sentiment, confidence, analysis, drivers, tradeIdea }
 *
 * Production: calls OpenAI GPT-4 with structured system prompt
 * Development: returns rich mock analysis
 */

const ANALYSIS_TEMPLATES: Record<string, { sentiment: string; confidence: number; analysis: string; drivers: string[] }> = {
  XAUUSD: {
    sentiment: 'Bullish',
    confidence: 78,
    analysis: 'Gold maintains bullish structure driven by persistent inflation expectations and USD weakness following the NFP miss. The metal is consolidating near key resistance at $2,350 after breaking above the 2024 highs. Fed rate cut expectations (now pricing 2 cuts in 2024) provide a structural tailwind. Geopolitical risk premium remains elevated, supporting safe-haven demand. On the technical side, the 4H chart shows price holding above the 20 EMA with bullish RSI divergence on the daily. Target: $2,380–$2,420 range.',
    drivers: ['Fed Rate Cut Expectations', 'USD Weakness Post-NFP', 'Geopolitical Risk Premium', 'Central Bank Gold Buying', 'ETF Inflow Acceleration'],
  },
  BTCUSD: {
    sentiment: 'Bullish',
    confidence: 81,
    analysis: 'Bitcoin is in the early stages of a post-halving supply shock rally. The April 2024 halving reduced daily supply issuance from ~900 to ~450 BTC/day, creating historical precedent for 6-18 month bull runs. Spot ETF inflows remain a dominant demand force, with daily net inflows averaging $350M+. On-chain metrics show long-term holders at record accumulation levels with exchange balances falling to multi-year lows. The next major resistance cluster is $72K (ATH), followed by psychological $80K and $100K targets within the current cycle.',
    drivers: ['Halving Supply Reduction', 'Spot ETF Daily Inflows', 'Institutional Adoption', 'On-Chain Accumulation', 'Macro Risk-On Environment'],
  },
};

async function callOpenAI(symbol: string, context: string): Promise<{ sentiment: string; confidence: number; analysis: string; drivers: string[] }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // Return mock if no API key configured
    return ANALYSIS_TEMPLATES[symbol] ?? {
      sentiment: 'Neutral',
      confidence: 50,
      analysis: `${symbol} is trading sideways with no clear directional bias. Mixed macro signals suggest waiting for confirmation before establishing positions.`,
      drivers: ['Mixed Signals', 'Uncertain Fed Path', 'Geopolitical Noise'],
    };
  }

  const systemPrompt = `You are an elite macro trading analyst at a top hedge fund. Analyze the following market context and provide structured JSON analysis. Be specific, data-driven, and actionable. Format: { "sentiment": "Bullish|Bearish|Neutral", "confidence": 0-100, "analysis": "detailed paragraph", "drivers": ["driver1", "driver2", "driver3"] }`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Analyze ${symbol}. Context: ${context}` },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) throw new Error('OpenAI API error');
  const json = await res.json();
  return JSON.parse(json.choices[0].message.content);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { symbol, marketData, recentNews } = body;

    if (!symbol) {
      return NextResponse.json({ error: 'symbol is required' }, { status: 400 });
    }

    const context = JSON.stringify({ marketData, recentNews: recentNews?.slice(0, 5) });
    const analysis = await callOpenAI(symbol, context);

    return NextResponse.json({
      success: true,
      symbol,
      ...analysis,
      generatedAt: new Date().toISOString(),
      model: process.env.OPENAI_API_KEY ? 'gpt-4o' : 'mock',
    });
  } catch (err) {
    console.error('AI analysis error:', err);
    return NextResponse.json({ error: 'Analysis failed', details: String(err) }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol') ?? 'XAUUSD';

  const analysis = ANALYSIS_TEMPLATES[symbol] ?? {
    sentiment: 'Neutral',
    confidence: 50,
    analysis: `${symbol} requires further analysis.`,
    drivers: ['Data Pending'],
  };

  return NextResponse.json({ success: true, symbol, ...analysis, generatedAt: new Date().toISOString() });
}
