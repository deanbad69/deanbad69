"""
AlphaDesk AI Microservice
=========================
FastAPI service that provides:
- Macro market analysis via OpenAI/Claude
- Technical indicator calculations
- Sentiment scoring
- Trade idea generation
- Risk management calculations

Run: uvicorn main:app --reload --port 8001
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv
from analyzer import MarketAnalyzer, TechnicalAnalyzer, RiskCalculator

load_dotenv()

app = FastAPI(
    title="AlphaDesk AI Microservice",
    description="AI-powered macro analysis engine for institutional trading",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://alphadesk.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analyzer = MarketAnalyzer()
technical = TechnicalAnalyzer()
risk_calc = RiskCalculator()


# ─── Models ──────────────────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    symbol: str
    timeframe: str = "4H"
    price_data: Optional[list] = None
    news_context: Optional[list[str]] = None
    macro_data: Optional[dict] = None


class TradeIdeaRequest(BaseModel):
    symbol: str
    direction: str  # 'Long' | 'Short'
    entry: float
    account_size: float = 10000
    risk_pct: float = 1.0


class RiskRequest(BaseModel):
    symbol: str
    entry: float
    stop_loss: float
    take_profit: float
    account_size: float
    risk_pct: float = 1.0


# ─── Routes ──────────────────────────────────────────────────────────────────

@app.get("/")
def health():
    return {"status": "online", "service": "AlphaDesk AI Engine", "version": "1.0.0"}


@app.post("/analyze")
async def analyze_market(req: AnalysisRequest):
    """Run full macro + technical AI analysis on a symbol."""
    try:
        result = await analyzer.full_analysis(
            symbol=req.symbol,
            timeframe=req.timeframe,
            price_data=req.price_data,
            news=req.news_context,
            macro=req.macro_data,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/analyze/{symbol}")
async def quick_analysis(symbol: str, timeframe: str = "4H"):
    """Quick analysis endpoint for a single symbol."""
    try:
        result = await analyzer.quick_analysis(symbol.upper(), timeframe)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/trade-idea")
async def generate_trade_idea(req: TradeIdeaRequest):
    """Generate a specific trade setup with entry, SL, TP."""
    try:
        idea = await analyzer.generate_trade_idea(
            symbol=req.symbol,
            direction=req.direction,
            entry=req.entry,
            account_size=req.account_size,
            risk_pct=req.risk_pct,
        )
        return idea
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/risk")
def calculate_risk(req: RiskRequest):
    """Calculate position size and risk metrics."""
    try:
        return risk_calc.calculate(
            entry=req.entry,
            stop_loss=req.stop_loss,
            take_profit=req.take_profit,
            account_size=req.account_size,
            risk_pct=req.risk_pct,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/sentiment/{symbol}")
async def get_sentiment(symbol: str):
    """Get AI-powered sentiment score for a symbol."""
    try:
        return await analyzer.get_sentiment(symbol.upper())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/briefing")
async def get_market_briefing():
    """Generate daily AI market briefing across all major markets."""
    try:
        return await analyzer.generate_briefing()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/technical")
def technical_analysis(symbol: str, prices: list[float], timeframe: str = "4H"):
    """Calculate technical indicators."""
    try:
        return technical.analyze(symbol=symbol, prices=prices, timeframe=timeframe)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
