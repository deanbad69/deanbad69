import { NextResponse } from 'next/server';

/**
 * GET /api/economic-calendar
 * Returns economic calendar events.
 * Production: connect to ForexFactory or Investing.com API
 * Development: returns mock events
 */

const EVENTS = [
  {
    id: '1',
    date: new Date().toISOString().split('T')[0],
    time: '08:30',
    timezone: 'EST',
    currency: 'USD',
    country: 'US',
    event: 'Non-Farm Payrolls',
    category: 'employment',
    importance: 'high',
    actual: '175K',
    forecast: '243K',
    previous: '270K',
    revised: '268K',
    description: 'Measures the change in the number of employed people during the previous month, excluding the farming industry.',
    impact: { USD: 'negative', GOLD: 'positive', STOCKS: 'negative' },
  },
  {
    id: '2',
    date: new Date().toISOString().split('T')[0],
    time: '08:30',
    timezone: 'EST',
    currency: 'USD',
    country: 'US',
    event: 'Unemployment Rate',
    category: 'employment',
    importance: 'high',
    actual: '3.9%',
    forecast: '3.8%',
    previous: '3.7%',
    revised: null,
    description: 'Measures the percentage of the total workforce that is unemployed and actively seeking employment.',
    impact: { USD: 'negative', GOLD: 'positive', STOCKS: 'mixed' },
  },
  {
    id: '3',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    timezone: 'EST',
    currency: 'USD',
    country: 'US',
    event: 'ISM Manufacturing PMI',
    category: 'business',
    importance: 'medium',
    actual: null,
    forecast: '50.1',
    previous: '50.3',
    revised: null,
    description: 'A monthly survey of purchasing managers at over 300 manufacturing firms.',
    impact: { USD: 'positive_if_beat', STOCKS: 'positive_if_beat' },
  },
  {
    id: '4',
    date: new Date().toISOString().split('T')[0],
    time: '13:00',
    timezone: 'GMT',
    currency: 'GBP',
    country: 'UK',
    event: 'BOE Interest Rate Decision',
    category: 'central_bank',
    importance: 'high',
    actual: null,
    forecast: '5.25%',
    previous: '5.25%',
    revised: null,
    description: 'The Bank of England sets the interest rate at which it lends to financial institutions.',
    impact: { GBP: 'hawkish_positive_dovish_negative' },
  },
  {
    id: '5',
    date: new Date().toISOString().split('T')[0],
    time: '20:00',
    timezone: 'EST',
    currency: 'USD',
    country: 'US',
    event: 'FOMC Meeting Minutes',
    category: 'central_bank',
    importance: 'high',
    actual: null,
    forecast: '-',
    previous: '-',
    revised: null,
    description: 'Detailed minutes from the most recent FOMC meeting, providing insights on the Fed\'s thinking.',
    impact: { USD: 'depends_on_tone', GOLD: 'inverse_USD', STOCKS: 'mixed' },
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const importance = searchParams.get('importance');
  const currency = searchParams.get('currency');
  const date = searchParams.get('date');

  let events = EVENTS;

  if (importance) {
    events = events.filter(e => e.importance === importance);
  }
  if (currency) {
    events = events.filter(e => e.currency === currency.toUpperCase());
  }
  if (date) {
    events = events.filter(e => e.date === date);
  }

  return NextResponse.json({
    success: true,
    count: events.length,
    events,
    source: 'mock',
    timestamp: new Date().toISOString(),
  });
}
