export interface Trade {
  id: string
  created_at: string
  date: string
  direction: 'LONG' | 'SHORT'
  entry: number
  sl: number
  tp: number
  lot_size: number
  pnl: number
  rr: number
  notes: string | null
}

export interface ChartCandle {
  time: number // unix timestamp (seconds)
  open: number
  high: number
  low: number
  close: number
}

export type Timeframe = '1min' | '5min' | '15min' | '1h' | '4h' | '1day'

export type ChartType = 'candlestick' | 'line'
