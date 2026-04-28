# Advanced Chart & Market Sessions — Design Spec
Date: 2026-04-27

## Overview

Two features:
1. **Advanced Live Chart** — EMA overlays, volume/RSI sub-panels, live price ticker, OHLC hover values
2. **Market Sessions Widget** — 24-hour timeline + session status rows on the Overview page

---

## Feature 1: Advanced Live Chart

### Chart Header Row

Left side:
- Live gold price fetched from `/api/price` every 30s
- Format: `2341.50` in JetBrains Mono 15px, color `#D4A843`
- Delta badge next to price: green `+0.50` or red `-0.50` since last fetch, pill badge style

Right side:
- Existing `TimeframeSelector` and `ChartToggle`
- New indicator toggle strip: `EMA 20` `EMA 50` `EMA 200` `Volume` `RSI`
- Each is a ghost pill button; active state uses gold highlight (`#D4A843` border + text)
- Default active: EMA 20, EMA 50, EMA 200, Volume. RSI off by default.

### Main Chart Panel

- Existing candlestick/line chart, height 420px
- EMA overlays computed client-side from candle close prices — no extra API call
  - EMA 20: `#D4A843` (gold), 1px
  - EMA 50: `#3B82F6` (blue), 1px
  - EMA 200: `#F59E0B` (amber), 1px
  - All EMAs: `priceLineVisible: false`, `lastValueVisible: false`
- Current price horizontal line: dashed, `#D4A843`, with price label on right axis (lightweight-charts `PriceLine`)
- OHLC row: on crosshair move, a fixed row above the chart renders `O: 2341.20  H: 2345.00  L: 2338.50  C: 2342.80` in JetBrains Mono 12px, color `#888`; cleared when crosshair leaves

### Volume Sub-Panel

- Rendered below the main chart, separated by a `1px #222` divider
- Height: 80px
- Green (`#22C55E`) bars for up candles, red (`#EF4444`) for down candles
- Max bar height = 60% of panel height (scaled to max volume in visible range)
- No Y-axis labels. X-axis shared with main chart (no separate axis rendered).
- Shown by default; hidden when `Volume` toggle is off

### RSI Sub-Panel

- Same structure as Volume panel, height 80px
- RSI(14) computed client-side
- Single line series, color `#888`, 1px
- Dashed horizontal lines at 70 (color `#EF4444`) and 30 (color `#22C55E`)
- Hidden by default; shown when `RSI` toggle is active

### Indicator Logic — `lib/indicators.ts`

Two pure exported functions, no side effects:

```ts
export function calcEMA(closes: number[], period: number): (number | null)[]
// Returns array same length as closes. First (period-1) values are null.

export function calcRSI(closes: number[], period: number): (number | null)[]
// Returns array same length as closes. First period values are null.
```

Both functions are independently testable. `ChartContainer` calls them when candle data or active indicators change.

### State

`ChartPage` holds:
- `chartType: ChartType`
- `timeframe: Timeframe`
- `activeIndicators: Set<'ema20' | 'ema50' | 'ema200' | 'volume' | 'rsi'>`
- `livePrice: number | null` + `priceDelta: number | null` (fetched every 30s)
- `ohlcHover: { open; high; low; close } | null` (set via chart crosshair subscription)

### File Changes

| File | Change |
|------|--------|
| `lib/indicators.ts` | New — EMA and RSI calculations |
| `components/chart/IndicatorToggle.tsx` | New — pill toggle strip |
| `components/chart/OhlcRow.tsx` | New — OHLC hover display |
| `components/chart/VolumePanel.tsx` | New — volume bars (canvas or div-based) |
| `components/chart/RsiPanel.tsx` | New — RSI line |
| `components/chart/ChartContainer.tsx` | Updated — EMA series + price line + crosshair subscription |
| `app/(dashboard)/chart/page.tsx` | Updated — live price fetch, indicator state, new layout |

---

## Feature 2: Market Sessions Widget

### Location

Added to `app/(dashboard)/overview/page.tsx` below the metrics grid. New component: `components/overview/MarketSessions.tsx`.

### Session Windows (Morocco time, UTC+1)

| Session | Open | Close | Color |
|---------|------|-------|-------|
| Sydney | 00:00 | 09:00 | `#3B82F6` |
| Tokyo | 02:00 | 11:00 | `#F59E0B` |
| London | 10:00 | 19:00 | `#D4A843` |
| New York | 15:00 | 00:00 | `#22C55E` |

Note: New York midnight boundary (15:00–00:00) wraps — handled by checking if current minutes-since-midnight >= 900 OR < 0 (i.e., `currentMins >= 900 || currentMins < 0`, simplified to `currentMins >= 900`).

### Live Clock

- `useEffect` with `setInterval(1000)` updates current Morocco time
- Displayed in JetBrains Mono above the timeline bar: `14:32:07  Mon 27 Apr`
- Morocco time derived from `Intl.DateTimeFormat` with `timeZone: 'Africa/Casablanca'`

### 24-Hour Timeline Bar

- Full-width `div`, height 32px, background `#1E1E1E`, border-radius 6px, relative position
- Each session rendered as an absolutely-positioned child div:
  - `left`: `(openMinutes / 1440) * 100%`
  - `width`: `(durationMinutes / 1440) * 100%`
  - Background: session color at 25% opacity when closed, 60% opacity when open
  - Session name label above the segment, 10px, session color
- "Now" cursor: absolutely-positioned vertical line, `2px` wide, white `#F0F0F0`, height 100%, positioned at `(currentMinutesSinceMidnight / 1440) * 100%`
- New York wraps past midnight — rendered as a single segment from 15:00 to the right edge of the bar (24:00). The bar always represents a fixed 24h window so no second segment is needed; the session is considered open if `currentMins >= 900` (15:00+) OR `currentMins < 0` (never, safe guard).

### Session Rows

Four rows below the bar:
```
● SYDNEY       00:00 – 09:00   CLOSED
● TOKYO        02:00 – 11:00   OPEN
● LONDON       10:00 – 19:00   OPEN
● NEW YORK     15:00 – 00:00   CLOSED
```
- Dot: 8px circle, session color
- Name: 12px, `#F0F0F0`, 500 weight, uppercase
- Times: 12px, `#555`, JetBrains Mono
- Status badge: existing pill style — green bg `#0F2A1A` + text `#22C55E` for OPEN; `#1E1E1E` + `#555` for CLOSED

### Component API

```ts
// No props — all data derived from current time client-side
export function MarketSessions() { ... }
```

Client component (`'use client'`). No external data fetching.

### File Changes

| File | Change |
|------|--------|
| `components/overview/MarketSessions.tsx` | New — full widget |
| `app/(dashboard)/overview/page.tsx` | Updated — add `<MarketSessions />` below metrics grid |

---

## Out of Scope

- Drawing tools, alerts, multi-symbol charts
- Server-side session data or user timezone configuration (Morocco hardcoded as UTC+1 / `Africa/Casablanca`)
- EMA period customization (fixed at 20, 50, 200)
