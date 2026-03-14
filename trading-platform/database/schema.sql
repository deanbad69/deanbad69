-- =====================================================
-- AlphaDesk Trading Platform — PostgreSQL Schema
-- =====================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For text search

-- ─── Users ──────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    username        VARCHAR(50) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    tier            VARCHAR(20) DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'elite')),
    account_size    DECIMAL(15, 2) DEFAULT 10000,
    risk_per_trade  DECIMAL(5, 2) DEFAULT 1.0,    -- % of account
    timezone        VARCHAR(50) DEFAULT 'UTC',
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Trade Journal ──────────────────────────────────
CREATE TABLE trades (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol          VARCHAR(20) NOT NULL,
    direction       VARCHAR(5) NOT NULL CHECK (direction IN ('Long', 'Short')),
    status          VARCHAR(10) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled')),

    -- Prices
    entry_price     DECIMAL(20, 5) NOT NULL,
    exit_price      DECIMAL(20, 5),
    stop_loss       DECIMAL(20, 5) NOT NULL,
    take_profit     DECIMAL(20, 5) NOT NULL,

    -- Sizing
    position_size   DECIMAL(15, 4) NOT NULL,
    risk_amount     DECIMAL(12, 2),
    pnl             DECIMAL(12, 2),
    pnl_pct         DECIMAL(8, 4),
    commission      DECIMAL(10, 2) DEFAULT 0,

    -- Metadata
    setup_name      VARCHAR(100),
    timeframe       VARCHAR(10),
    session         VARCHAR(20),     -- 'london' | 'newyork' | 'asia' | 'sydney'
    notes           TEXT,
    emotions        TEXT,
    rating          SMALLINT CHECK (rating BETWEEN 1 AND 5),
    tags            TEXT[],

    -- AI fields
    ai_score        SMALLINT,        -- AI quality score 0-100
    ai_feedback     TEXT,            -- AI analysis of the trade

    -- Timestamps
    opened_at       TIMESTAMPTZ DEFAULT NOW(),
    closed_at       TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_symbol ON trades(symbol);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_opened_at ON trades(opened_at DESC);

-- ─── AI Market Analysis Cache ──────────────────────
CREATE TABLE market_analyses (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol          VARCHAR(20) NOT NULL,
    timeframe       VARCHAR(10) NOT NULL DEFAULT '4H',
    sentiment       VARCHAR(10) NOT NULL CHECK (sentiment IN ('Bullish', 'Bearish', 'Neutral')),
    confidence      SMALLINT NOT NULL CHECK (confidence BETWEEN 0 AND 100),
    analysis        TEXT NOT NULL,
    drivers         TEXT[],
    risks           TEXT[],
    key_levels      JSONB,
    trade_setup     JSONB,
    ai_model        VARCHAR(50) DEFAULT 'gpt-4o',
    generated_at    TIMESTAMPTZ DEFAULT NOW(),
    expires_at      TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '4 hours'),

    UNIQUE(symbol, timeframe, generated_at)
);

CREATE INDEX idx_analyses_symbol ON market_analyses(symbol);
CREATE INDEX idx_analyses_generated ON market_analyses(generated_at DESC);

-- ─── Market Briefings ──────────────────────────────
CREATE TABLE market_briefings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title           TEXT NOT NULL,
    summary         TEXT NOT NULL,
    category        VARCHAR(20) CHECK (category IN ('commodity', 'forex', 'rates', 'crypto', 'macro', 'equity')),
    sentiment       VARCHAR(10) CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    affected_symbols TEXT[],
    source          VARCHAR(50) DEFAULT 'ai_generated',
    published_at    TIMESTAMPTZ DEFAULT NOW(),
    expires_at      TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours')
);

CREATE INDEX idx_briefings_category ON market_briefings(category);
CREATE INDEX idx_briefings_published ON market_briefings(published_at DESC);

-- ─── Economic Calendar Events ─────────────────────
CREATE TABLE economic_events (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_date      DATE NOT NULL,
    event_time      TIME,
    timezone        VARCHAR(20) DEFAULT 'EST',
    currency        VARCHAR(5) NOT NULL,
    country         VARCHAR(5),
    event_name      TEXT NOT NULL,
    category        VARCHAR(50),
    importance      VARCHAR(10) CHECK (importance IN ('low', 'medium', 'high')),
    actual          VARCHAR(30),
    forecast        VARCHAR(30),
    previous        VARCHAR(30),
    revised         VARCHAR(30),
    description     TEXT,
    source          VARCHAR(50) DEFAULT 'forexfactory',
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_events_date ON economic_events(event_date);
CREATE INDEX idx_events_currency ON economic_events(currency);
CREATE INDEX idx_events_importance ON economic_events(importance);

-- ─── Capital Flows ─────────────────────────────────
CREATE TABLE capital_flows (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset           VARCHAR(50) NOT NULL,
    symbol          VARCHAR(20) NOT NULL,
    flow_score      SMALLINT CHECK (flow_score BETWEEN -100 AND 100),
    change_24h      DECIMAL(8, 2),
    methodology     VARCHAR(50) DEFAULT 'proprietary',
    recorded_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_flows_symbol ON capital_flows(symbol);
CREATE INDEX idx_flows_recorded ON capital_flows(recorded_at DESC);

-- ─── User Psychology Log ──────────────────────────
CREATE TABLE psychology_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date        DATE NOT NULL DEFAULT CURRENT_DATE,
    mood_score      SMALLINT CHECK (mood_score BETWEEN 1 AND 10),
    discipline      SMALLINT CHECK (discipline BETWEEN 1 AND 10),
    focus           SMALLINT CHECK (focus BETWEEN 1 AND 10),
    confidence      SMALLINT CHECK (confidence BETWEEN 1 AND 10),
    notes           TEXT,
    habits_completed TEXT[],
    biases_detected  TEXT[],
    ai_coaching     TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, log_date)
);

-- ─── Community Posts ──────────────────────────────
CREATE TABLE community_posts (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    symbols         TEXT[],
    direction       VARCHAR(5) CHECK (direction IN ('Long', 'Short', NULL)),
    tags            TEXT[],
    likes_count     INTEGER DEFAULT 0,
    comments_count  INTEGER DEFAULT 0,
    is_pinned       BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_posts_user ON community_posts(user_id);
CREATE INDEX idx_posts_created ON community_posts(created_at DESC);
CREATE INDEX idx_posts_symbols ON community_posts USING GIN(symbols);

-- ─── Post Likes ───────────────────────────────────
CREATE TABLE post_likes (
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    post_id         UUID REFERENCES community_posts(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, post_id)
);

-- ─── Watchlists ───────────────────────────────────
CREATE TABLE watchlists (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL DEFAULT 'My Watchlist',
    symbols         TEXT[] NOT NULL DEFAULT '{}',
    is_default      BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Price Alerts ─────────────────────────────────
CREATE TABLE price_alerts (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol          VARCHAR(20) NOT NULL,
    condition       VARCHAR(10) CHECK (condition IN ('above', 'below', 'crosses')),
    price           DECIMAL(20, 5) NOT NULL,
    message         TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    triggered_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Backtests ────────────────────────────────────
CREATE TABLE backtests (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    strategy_name   VARCHAR(100) NOT NULL,
    symbol          VARCHAR(20) NOT NULL,
    timeframe       VARCHAR(10) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    initial_capital DECIMAL(15, 2) NOT NULL,
    final_capital   DECIMAL(15, 2),

    -- Performance metrics
    total_trades    INTEGER,
    winning_trades  INTEGER,
    losing_trades   INTEGER,
    win_rate        DECIMAL(5, 2),
    avg_rr          DECIMAL(5, 2),
    profit_factor   DECIMAL(8, 4),
    sharpe_ratio    DECIMAL(8, 4),
    max_drawdown    DECIMAL(8, 4),
    total_return    DECIMAL(10, 4),

    -- Strategy config
    parameters      JSONB,
    equity_curve    JSONB,    -- Array of {date, value} points

    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Useful Views ─────────────────────────────────

-- User performance summary
CREATE VIEW user_performance AS
SELECT
    u.id,
    u.username,
    COUNT(t.id)                                         AS total_trades,
    COUNT(t.id) FILTER (WHERE t.status = 'closed')      AS closed_trades,
    COUNT(t.id) FILTER (WHERE t.pnl > 0)                AS winning_trades,
    ROUND(
        COUNT(t.id) FILTER (WHERE t.pnl > 0)::DECIMAL /
        NULLIF(COUNT(t.id) FILTER (WHERE t.status = 'closed'), 0) * 100, 2
    )                                                   AS win_rate,
    COALESCE(SUM(t.pnl), 0)                             AS total_pnl,
    COALESCE(AVG(t.pnl) FILTER (WHERE t.status = 'closed'), 0) AS avg_pnl_per_trade
FROM users u
LEFT JOIN trades t ON t.user_id = u.id
GROUP BY u.id, u.username;

-- Recent market signals
CREATE VIEW latest_analyses AS
SELECT DISTINCT ON (symbol, timeframe)
    id, symbol, timeframe, sentiment, confidence, analysis, drivers, generated_at
FROM market_analyses
WHERE expires_at > NOW()
ORDER BY symbol, timeframe, generated_at DESC;

-- ─── Triggers ─────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON trades FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Seed Demo Data ───────────────────────────────
INSERT INTO market_analyses (symbol, timeframe, sentiment, confidence, analysis, drivers) VALUES
    ('XAUUSD', '4H', 'Bullish', 78, 'Gold in strong uptrend driven by dollar weakness and geopolitical risk premium.', ARRAY['Fed Rate Cut Expectations', 'USD Weakness', 'Geopolitical Risk', 'ETF Inflows']),
    ('BTCUSD', 'Daily', 'Bullish', 81, 'Bitcoin post-halving supply shock thesis playing out with strong ETF demand.', ARRAY['Halving Supply Shock', 'ETF Inflows', 'Institutional Adoption']),
    ('GBPUSD', '4H', 'Bearish', 64, 'Sterling under pressure from BOE dovish shift and weak UK fundamentals.', ARRAY['BOE Rate Cut Signals', 'Weak UK GDP', 'USD Strength'])
ON CONFLICT DO NOTHING;
