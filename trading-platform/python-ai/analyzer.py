"""
AlphaDesk AI Analyzer
======================
Core analysis engine using OpenAI GPT-4 / Claude for macro intelligence.
"""

import os
import json
from datetime import datetime
from typing import Optional
import asyncio

try:
    from openai import AsyncOpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

try:
    import anthropic
    ANTHROPIC_AVAILABLE = True
except ImportError:
    ANTHROPIC_AVAILABLE = False


# ─── Macro Analysis System Prompt ─────────────────────────────────────────────
SYSTEM_PROMPT = """You are a senior macro trading analyst at a top-tier hedge fund.
Your analysis is used by professional traders for real capital decisions.

When analyzing markets:
1. Focus on macro drivers: central bank policy, inflation, growth, risk sentiment
2. Reference key data points: recent releases, central bank speeches, positioning data
3. Identify technical levels that align with macro thesis
4. Provide a clear, actionable bias with specific entry areas
5. Always quantify confidence (0-100%) based on signal quality

Return analysis as structured JSON only.
"""

ANALYSIS_SCHEMA = {
    "sentiment": "Bullish | Bearish | Neutral",
    "confidence": "integer 0-100",
    "analysis": "2-3 paragraph detailed macro + technical analysis",
    "key_levels": {
        "support": ["list of support levels"],
        "resistance": ["list of resistance levels"],
    },
    "drivers": ["list of 4-6 macro drivers"],
    "risks": ["list of 2-3 key risks to the thesis"],
    "trade_setup": {
        "entry_zone": "price range",
        "stop_loss": "price",
        "target_1": "price",
        "target_2": "price",
        "rr_ratio": "number",
    },
}

# Mock responses for development (no API key needed)
MOCK_ANALYSES = {
    "XAUUSD": {
        "sentiment": "Bullish",
        "confidence": 78,
        "analysis": "Gold maintains its bullish structure as the confluence of dollar weakness, elevated geopolitical uncertainty, and shifting Fed rate expectations create a favorable macro backdrop. The NFP miss this week was a significant catalyst, reviving rate cut expectations and weakening the DXY. Technically, price has broken above the critical $2,330 resistance zone, which is now expected to act as support on any retest. The 4H chart shows a clean bullish impulse with RSI holding above 55. Central bank buying remains a structural demand driver, with Q1 2024 purchases at record highs according to the World Gold Council. The next significant resistance cluster lies at $2,385 (previous ATH area) followed by the psychological $2,400 level.",
        "key_levels": {"support": ["2,318", "2,295", "2,265"], "resistance": ["2,362", "2,385", "2,400"]},
        "drivers": ["Fed Rate Cut Expectations", "USD Weakness", "Geopolitical Risk Premium", "Central Bank Buying", "ETF Inflow Acceleration", "Real Yield Compression"],
        "risks": ["Stronger-than-expected CPI data", "Fed hawkish surprise", "Risk-off liquidation event"],
        "trade_setup": {"entry_zone": "2,325–2,335", "stop_loss": "2,308", "target_1": "2,365", "target_2": "2,390", "rr_ratio": 2.2},
    },
    "BTCUSD": {
        "sentiment": "Bullish",
        "confidence": 81,
        "analysis": "Bitcoin's post-halving supply shock thesis is playing out as the market digests the reduced daily issuance from ~900 to ~450 BTC/day. Historical cycles show that the most explosive price action typically occurs 6-12 months after the halving event, suggesting we are in the early innings. Spot ETF flows represent a structural shift — institutional demand is now a permanent feature of the market. On-chain metrics confirm strong holder conviction with exchange balances at multi-year lows and the long-term holder cohort at record sizes. The macro environment is supportive with risk-on sentiment and dollar weakness. The $65K zone has held on multiple tests and represents a high-quality support level for continuation higher.",
        "key_levels": {"support": ["65,000", "62,500", "58,000"], "resistance": ["72,000", "80,000", "100,000"]},
        "drivers": ["Halving Supply Shock", "Spot ETF Daily Inflows ($350M+ avg)", "Institutional Adoption Wave", "On-Chain Accumulation", "Macro Risk-On Environment"],
        "risks": ["Regulatory action", "Mt. Gox distribution fear", "Macro risk-off event"],
        "trade_setup": {"entry_zone": "65,000–66,500", "stop_loss": "62,000", "target_1": "72,000", "target_2": "80,000", "rr_ratio": 2.5},
    },
    "GBPUSD": {
        "sentiment": "Bearish",
        "confidence": 64,
        "analysis": "Sterling faces mounting headwinds as the BOE pivots more dovishly than peers. With two MPC members voting for an immediate cut and Governor Bailey signaling a potential June move, the rate differential narrative is shifting against GBP. UK economic data continues to disappoint with GDP running near zero and manufacturing PMI in contraction. The political backdrop adds another uncertainty premium ahead of expected general elections. Technically, GBP/USD has rejected from the key 1.2800 resistance level and is now threatening a break below the 1.2680 support zone, which would open the door to 1.2550. Dollar strength from a delayed Fed easing cycle provides additional headwinds.",
        "key_levels": {"support": ["1.2650", "1.2580", "1.2520"], "resistance": ["1.2750", "1.2800", "1.2880"]},
        "drivers": ["BOE Dovish Pivot", "USD Strength (Fed Higher-for-Longer)", "Weak UK GDP", "Manufacturing PMI Contraction", "Political Uncertainty Premium"],
        "risks": ["Hot UK inflation data", "Dollar broad weakening", "Risk-on rally"],
        "trade_setup": {"entry_zone": "1.2740–1.2760", "stop_loss": "1.2815", "target_1": "1.2640", "target_2": "1.2580", "rr_ratio": 2.1},
    },
}


class MarketAnalyzer:
    def __init__(self):
        self.openai_key = os.getenv("OPENAI_API_KEY")
        self.anthropic_key = os.getenv("ANTHROPIC_API_KEY")

        if self.openai_key and OPENAI_AVAILABLE:
            self.client = AsyncOpenAI(api_key=self.openai_key)
            self.provider = "openai"
        else:
            self.client = None
            self.provider = "mock"

    async def _call_ai(self, user_prompt: str) -> dict:
        if self.provider == "mock" or not self.client:
            # Simulate AI delay
            await asyncio.sleep(0.1)
            return {}

        response = await self.client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.7,
            response_format={"type": "json_object"},
        )
        return json.loads(response.choices[0].message.content)

    async def full_analysis(
        self,
        symbol: str,
        timeframe: str = "4H",
        price_data: Optional[list] = None,
        news: Optional[list] = None,
        macro: Optional[dict] = None,
    ) -> dict:
        prompt = f"""
        Analyze {symbol} on {timeframe} timeframe.
        Recent news: {json.dumps(news or [])}
        Macro context: {json.dumps(macro or {})}
        Price data summary: {json.dumps(price_data[:10] if price_data else [])}

        Return JSON with schema: {json.dumps(ANALYSIS_SCHEMA)}
        """

        if self.provider == "mock":
            result = MOCK_ANALYSES.get(symbol.upper(), {
                "sentiment": "Neutral",
                "confidence": 50,
                "analysis": f"{symbol} is in consolidation. Awaiting clearer directional signal.",
                "drivers": ["Mixed Signals"],
                "risks": ["Uncertain macro environment"],
            })
        else:
            result = await self._call_ai(prompt)

        return {
            "success": True,
            "symbol": symbol,
            "timeframe": timeframe,
            "provider": self.provider,
            "generatedAt": datetime.utcnow().isoformat(),
            **result,
        }

    async def quick_analysis(self, symbol: str, timeframe: str = "4H") -> dict:
        return await self.full_analysis(symbol=symbol, timeframe=timeframe)

    async def get_sentiment(self, symbol: str) -> dict:
        analysis = MOCK_ANALYSES.get(symbol, {})
        return {
            "symbol": symbol,
            "sentiment": analysis.get("sentiment", "Neutral"),
            "confidence": analysis.get("confidence", 50),
            "timestamp": datetime.utcnow().isoformat(),
        }

    async def generate_trade_idea(
        self,
        symbol: str,
        direction: str,
        entry: float,
        account_size: float,
        risk_pct: float,
    ) -> dict:
        analysis = MOCK_ANALYSES.get(symbol.upper(), {})
        setup = analysis.get("trade_setup", {})

        risk_amount = account_size * (risk_pct / 100)
        sl = setup.get("stop_loss", entry * 0.99 if direction == "Long" else entry * 1.01)
        tp1 = setup.get("target_1", entry * 1.02 if direction == "Long" else entry * 0.98)
        tp2 = setup.get("target_2", entry * 1.04 if direction == "Long" else entry * 0.96)

        sl_pips = abs(entry - float(str(sl).replace(",", "")))
        tp1_pips = abs(float(str(tp1).replace(",", "")) - entry)
        rr = round(tp1_pips / sl_pips, 2) if sl_pips > 0 else 2.0

        return {
            "symbol": symbol,
            "direction": direction,
            "entry": entry,
            "stop_loss": sl,
            "take_profit_1": tp1,
            "take_profit_2": tp2,
            "risk_reward": rr,
            "position_size": round(risk_amount / sl_pips, 2) if sl_pips > 0 else 1.0,
            "risk_amount": risk_amount,
            "reasoning": analysis.get("analysis", "")[:400],
            "catalysts": analysis.get("drivers", [])[:4],
            "confidence": analysis.get("confidence", 65),
            "generatedAt": datetime.utcnow().isoformat(),
        }

    async def generate_briefing(self) -> dict:
        return {
            "success": True,
            "generatedAt": datetime.utcnow().isoformat(),
            "provider": self.provider,
            "briefing": [
                {
                    "title": "Dollar Weakens on NFP Miss — Gold Surges",
                    "category": "macro",
                    "content": "The US Dollar Index fell sharply after non-farm payrolls missed expectations at 175K vs 243K forecast. Gold immediately rallied $18 to $2,348 as rate cut bets were revived. Markets now price 2 Fed cuts in 2024, restoring some of the dovish narrative.",
                    "impact": "high",
                    "affected_symbols": ["DXY", "XAUUSD", "EURUSD"],
                },
                {
                    "title": "Bitcoin Post-Halving Momentum Accelerates",
                    "category": "crypto",
                    "content": "Bitcoin broke above $67,000 for the first time since the ATH test as post-halving sentiment strengthens. Spot ETF inflows remain consistently strong, with $487M in single-day flows recorded yesterday. On-chain data shows continued accumulation by long-term holders.",
                    "impact": "high",
                    "affected_symbols": ["BTCUSD", "ETHUSD"],
                },
                {
                    "title": "BOE Signals June Rate Cut — GBP Under Pressure",
                    "category": "rates",
                    "content": "The Bank of England held rates but with an increasingly dovish tone. Two members voted for an immediate 25bps cut, and Governor Bailey suggested June is 'live'. GBP/USD fell to 1.2718, testing key support levels.",
                    "impact": "high",
                    "affected_symbols": ["GBPUSD", "EURGBP"],
                },
            ],
        }


class TechnicalAnalyzer:
    def analyze(self, symbol: str, prices: list[float], timeframe: str = "4H") -> dict:
        if not prices or len(prices) < 20:
            return {"error": "Insufficient price data (minimum 20 bars required)"}

        import statistics

        # SMA calculations
        sma20 = sum(prices[-20:]) / 20
        sma50 = sum(prices[-50:]) / min(50, len(prices))
        current = prices[-1]

        # Volatility (standard deviation)
        stdev = statistics.stdev(prices[-20:])
        bb_upper = sma20 + 2 * stdev
        bb_lower = sma20 - 2 * stdev

        # Simple RSI calculation
        gains = [max(prices[i] - prices[i - 1], 0) for i in range(-14, 0)]
        losses = [max(prices[i - 1] - prices[i], 0) for i in range(-14, 0)]
        avg_gain = sum(gains) / 14
        avg_loss = sum(losses) / 14
        rs = avg_gain / avg_loss if avg_loss != 0 else 100
        rsi = 100 - (100 / (1 + rs))

        # Trend bias
        trend = "Bullish" if current > sma20 > sma50 else "Bearish" if current < sma20 < sma50 else "Neutral"

        return {
            "symbol": symbol,
            "timeframe": timeframe,
            "current_price": current,
            "indicators": {
                "sma20": round(sma20, 4),
                "sma50": round(sma50, 4),
                "rsi14": round(rsi, 2),
                "bb_upper": round(bb_upper, 4),
                "bb_lower": round(bb_lower, 4),
                "atr": round(stdev, 4),
            },
            "trend": trend,
            "signals": {
                "price_vs_sma20": "above" if current > sma20 else "below",
                "rsi_zone": "overbought" if rsi > 70 else "oversold" if rsi < 30 else "neutral",
                "bb_position": "upper" if current > bb_upper else "lower" if current < bb_lower else "middle",
            },
            "timestamp": datetime.utcnow().isoformat(),
        }


class RiskCalculator:
    def calculate(
        self,
        entry: float,
        stop_loss: float,
        take_profit: float,
        account_size: float,
        risk_pct: float = 1.0,
    ) -> dict:
        risk_amount = account_size * (risk_pct / 100)
        sl_distance = abs(entry - stop_loss)
        tp_distance = abs(take_profit - entry)

        if sl_distance == 0:
            raise ValueError("Stop loss cannot equal entry price")

        position_size = risk_amount / sl_distance
        rr_ratio = tp_distance / sl_distance
        potential_profit = position_size * tp_distance
        potential_loss = position_size * sl_distance

        return {
            "entry": entry,
            "stop_loss": stop_loss,
            "take_profit": take_profit,
            "position_size": round(position_size, 4),
            "risk_amount": round(risk_amount, 2),
            "potential_profit": round(potential_profit, 2),
            "potential_loss": round(potential_loss, 2),
            "risk_reward_ratio": round(rr_ratio, 2),
            "risk_pct_account": risk_pct,
            "account_size": account_size,
            "breakeven_win_rate": round(1 / (1 + rr_ratio) * 100, 1),
        }
