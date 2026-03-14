# AlphaDesk — AI Trading Intelligence Platform

> Institutional-grade AI-powered macro trading intelligence. Inspired by Bloomberg Terminal, TradingView, and hedge fund dashboards.

---

## Features

| Feature | Status |
|---|---|
| Dark glassmorphism UI (neon green theme) | ✅ |
| Global market session timers (London, NY, Tokyo, Sydney) | ✅ |
| AI Macro Desk (XAUUSD, US30, US100, GBPUSD, EURUSD, BTCUSD) | ✅ |
| AI Market Briefing ("For You") | ✅ |
| Capital Flow Indicator | ✅ |
| Economic Calendar | ✅ |
| Trading Journal (log, track, analyze trades) | ✅ |
| Performance Reports + Backtesting Insights | ✅ |
| Psychology Tracker + Bias Detection | ✅ |
| Community (posts, leaderboard, discussions) | ✅ |
| AI Trade Idea Generator | ✅ |
| Next.js API Routes (market data, AI analysis, news, calendar) | ✅ |
| Python FastAPI AI Microservice | ✅ |
| PostgreSQL schema with full data model | ✅ |
| Docker Compose (full stack) | ✅ |

---

## Tech Stack

```
Frontend:    Next.js 16 · TailwindCSS v4 · React · Framer Motion · Recharts
Backend:     Next.js API Routes (Node.js)
AI Engine:   Python FastAPI · OpenAI GPT-4o · Anthropic Claude
Database:    PostgreSQL 16
Cache:       Redis
Deploy:      Docker Compose
```

---

## Quick Start

### 1. Install dependencies
```bash
cd trading-platform
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
# Add your API keys to .env.local
```

### 3. Run development server
```bash
npm run dev
```
Visit http://localhost:3000 — redirects to `/dashboard`.

### 4. Run with Docker (full stack)
```bash
docker-compose up -d
```

### 5. Start Python AI microservice
```bash
cd python-ai
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

---

## Project Structure

```
trading-platform/
├── app/
│   ├── dashboard/          # Main dashboard
│   ├── reports/            # Performance analytics + backtesting
│   ├── calendar/           # Economic calendar
│   ├── macro-desk/         # Full AI macro analysis
│   ├── psychology/         # Trading psychology tracker
│   ├── journal/            # Trade journal
│   ├── community/          # Social trading feed
│   ├── settings/           # API keys + preferences
│   └── api/
│       ├── market-data/    # Price feeds (AlphaVantage)
│       ├── ai-analysis/    # OpenAI-powered analysis
│       ├── news/           # NewsAPI integration
│       └── economic-calendar/  # Event calendar
├── components/
│   ├── layout/             # Sidebar, TopBar
│   ├── dashboard/          # All dashboard widgets
│   └── ui/                 # Shared UI (GlassCard, etc.)
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   └── mockData.ts         # Development mock data
├── python-ai/
│   ├── main.py             # FastAPI app
│   ├── analyzer.py         # AI analysis engine
│   └── requirements.txt
├── database/
│   └── schema.sql          # Complete PostgreSQL schema
├── docker-compose.yml
└── .env.example
```

---

## API Endpoints

### Next.js Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/market-data` | GET | Real-time prices (XAUUSD, BTC, etc.) |
| `/api/market-data?symbols=XAUUSD,BTCUSD` | GET | Specific symbols |
| `/api/ai-analysis` | POST | AI macro analysis for a symbol |
| `/api/ai-analysis?symbol=XAUUSD` | GET | Quick analysis |
| `/api/news` | GET | Financial news feed |
| `/api/news?category=crypto` | GET | Filtered news |
| `/api/economic-calendar` | GET | Today's economic events |

### Python AI Microservice (:8001)

| Endpoint | Method | Description |
|---|---|---|
| `/analyze/{symbol}` | GET | Full macro + technical analysis |
| `/trade-idea` | POST | Generate specific trade setup |
| `/risk` | POST | Position size + risk calculation |
| `/sentiment/{symbol}` | GET | AI sentiment score |
| `/briefing` | GET | Daily market briefing |

---

## Connecting Live Data

### AlphaVantage (Market Prices)
```
ALPHA_VANTAGE_API_KEY=your-key
```

### OpenAI (AI Analysis)
```
OPENAI_API_KEY=sk-your-key
```
The AI analysis route auto-detects the key and switches from mock to GPT-4o.

### NewsAPI
```
NEWS_API_KEY=your-key
```

---

## Database

```bash
psql -c "CREATE DATABASE alphadesk;"
psql -d alphadesk -f database/schema.sql
```

---

## UI Design System

- **Primary:** `#00ff88` neon green
- **Background:** `#050a0f` deep navy-black
- **Cards:** Glassmorphism — `rgba(10,25,47,0.85)` + backdrop blur
- **Animations:** Framer Motion entrance, hover, count-up effects
- **Charts:** Recharts with custom neon styling
