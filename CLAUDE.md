# tradingship — Gold CFD Trading Dashboard

## Approach
- Read existing files before writing. Don't re-read unless changed.
- Thorough in reasoning, concise in output.
- Skip files over 100KB unless required.
- No sycophantic openers or closing fluff.
- No emojis or em-dashes.
- Do not guess APIs, versions, flags, commit SHAs, or package names. Verify by reading code or docs before asserting.

## Core Rules

Short sentences only (8-10 words max). No filler, no preamble, no pleasantries. Tool first. Result first. No explain unless asked. Code stays normal. English gets compressed.
Formatting

Output sounds human. Never AI-generated. Never use em-dashes or replacement hyphens. Avoid parenthetical clauses entirely. Hyphens map to standard grammar only.

## Stack
Nextjs  + Tailwind CSS + shadcn + reactQuery tanstack + Supabase + yahoo-finance2 (gold futures GC=F) + Gemini

## What this app is
A personal trading dashboard for XAUUSD CFD day trading.
Sections: Overview, Live Chart, Trade Journal, Risk Calculator, AI Analyzer, Statistics.

## Key rules
- All monetary values in USD
- use shadcn for components
- Gold prices in XAUUSD format (e.g. 2341.50)
- Lot sizes to 2 decimal places
- Never hardcode API keys — use .env variables
- Keep components small and single-responsibility


## Design

# GoldDesk — Design System

## Personality
Clean, professional, data-dense. Feels like a Bloomberg terminal crossed with a modern SaaS dashboard.
No decorative elements. Every pixel earns its place. Dark mode first.

---

## Logo
- Mark: a T that doubles as an anchor. Use `components/brand/Logo.tsx`, never redraw it.
- Name: "Tradingship" in JetBrains Mono, uppercase, letter-spacing 0.16em.
- Color: gold #D4A843 on dark backgrounds only.
- Icons: `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`. Change all three together.

---

## Color Palette

### Base
- Background primary:   #0F0F0F   (main app bg)
- Background secondary: #161616   (sidebar, cards)
- Background tertiary:  #1E1E1E   (inputs, hover states)
- Border:               #2A2A2A   (all borders, 1px)
- Border subtle:        #222222   (dividers)

### Text
- Text primary:         #F0F0F0   (headings, values)
- Text secondary:       #888888   (labels, descriptions)
- Text muted:           #555555   (hints, placeholders)

### Brand — Gold
- Gold primary:         #D4A843   (logo, active nav, highlights)
- Gold light:           #F5C842   (hover, glow on gold elements)
- Gold bg:              #1A1500   (gold-tinted surfaces, e.g. result cards)
- Gold border:          #3A2E00   (border on gold-tinted surfaces)

### Semantic
- Green (profit/bull):  #22C55E   text / #0F2A1A bg
- Red (loss/bear):      #EF4444   text / #2A0F0F bg
- Blue (neutral/info):  #3B82F6   text / #0F1A2A bg
- Amber (warning):      #F59E0B   text / #2A1A00 bg

---

## Typography

Font stack: `'Inter', system-ui, sans-serif`
Import from Google Fonts: Inter 400, 500

| Role            | Size  | Weight | Color          |
|-----------------|-------|--------|----------------|
| Page title      | 16px  | 500    | text-primary   |
| Section label   | 11px  | 500    | text-muted, uppercase, letter-spacing 0.08em |
| Card heading    | 13px  | 500    | text-secondary |
| Body / labels   | 13px  | 400    | text-secondary |
| Metric value    | 22px  | 500    | text-primary   |
| Metric sub      | 11px  | 400    | text-muted     |
| Price (live)    | 15px  | 500    | text-primary   |
| Monospace data  | 12px  | 400    | `'JetBrains Mono', monospace` |

---

## Layout

### App shell
```
[sidebar 220px fixed] [main content flex-1]
```
- Topbar height: 48px
- Sidebar padding: 16px top, 0 sides
- Content padding: 20px
- No outer scrollbars — each panel scrolls internally if needed

### Grid system
- 2-col grid gap: 16px
- 4-col metrics grid gap: 12px
- Card padding: 16px 18px
- Section spacing (between cards): 16px

---

## Components

### Cards
```css
background: #161616;
border: 1px solid #2A2A2A;
border-radius: 10px;
padding: 16px 18px;
```
No drop shadows. No gradients. Flat only.

### Metric cards (summary numbers)
```css
background: #1E1E1E;
border-radius: 8px;
padding: 12px 14px;
```
- Label: 11px, #555, uppercase
- Value: 22px, 500 weight, color depends on sign
- Sub: 11px, #555

### Badges / pills
```css
font-size: 10px;
font-weight: 500;
padding: 2px 7px;
border-radius: 4px;
```
- Bull:    color #22C55E, bg #0F2A1A
- Bear:    color #EF4444, bg #2A0F0F
- Neutral: color #888,    bg #1E1E1E

### Inputs
```css
background: #1E1E1E;
border: 1px solid #2A2A2A;
border-radius: 6px;
padding: 7px 10px;
font-size: 13px;
color: #F0F0F0;
outline: none;
```
On focus: `border-color: #D4A843`

### Primary button (calculate, analyze)
```css
background: #D4A843;
color: #0A0800;
border: none;
border-radius: 6px;
padding: 8px 16px;
font-size: 13px;
font-weight: 500;
cursor: pointer;
```
On hover: `background: #F5C842`

### Ghost button (secondary actions)
```css
background: transparent;
border: 1px solid #2A2A2A;
color: #888;
border-radius: 6px;
padding: 7px 14px;
font-size: 13px;
```
On hover: `border-color: #D4A843; color: #D4A843`

### Navigation item (sidebar)
```css
display: flex;
align-items: center;
gap: 10px;
padding: 8px 18px;
font-size: 13px;
color: #888;
cursor: pointer;
border-right: 2px solid transparent;
```
Active state:
```css
color: #F0F0F0;
border-right-color: #D4A843;
background: #1A1500;
```

### Section title
```css
font-size: 11px;
font-weight: 500;
color: #555;
text-transform: uppercase;
letter-spacing: 0.08em;
margin-bottom: 12px;
```

### Dividers
```css
border: none;
border-top: 1px solid #222;
```

---

## Chart style (Recharts or lightweight-charts)

- Background: transparent (sits on card bg)
- Grid lines: #1E1E1E, 1px, dashed
- Axis labels: 11px, #555
- Candles: green #22C55E / red #EF4444
- Area fill under line: gold #D4A843 at 8% opacity
- Crosshair: #2A2A2A
- Tooltip:
  ```css
  background: #161616;
  border: 1px solid #2A2A2A;
  border-radius: 6px;
  font-size: 12px;
  padding: 8px 12px;
  ```

---

## Result highlight (calculator output, key values)
```css
background: #1A1500;
border: 1px solid #3A2E00;
border-radius: 8px;
padding: 12px 14px;
```
- Label: 11px, #9A7A20
- Value: 18px, 500 weight, #D4A843

---

## Journal entry row
```css
display: flex;
align-items: center;
gap: 12px;
padding: 8px 0;
border-bottom: 1px solid #222;
font-size: 13px;
```
- Direction badge (LONG/SHORT): 10px, 500, pill style using semantic colors
- Trade pair: 13px, #F0F0F0, 500
- Detail line: 11px, #555
- P&L: right-aligned, 500, green/red

---

## AI analyzer bubble
```css
background: #161616;
border: 1px solid #2A2A2A;
border-left: 3px solid #D4A843;
border-radius: 0 8px 8px 0;
padding: 12px 14px;
font-size: 13px;
color: #888;
line-height: 1.7;
```
Tags (entry, SL, TP, bias):
```css
background: #1A1500;
color: #D4A843;
font-size: 10px;
padding: 2px 7px;
border-radius: 3px;
margin: 4px 4px 0 0;
```

---

## Spacing cheatsheet
| Token   | Value |
|---------|-------|
| xs      | 4px   |
| sm      | 8px   |
| md      | 12px  |
| lg      | 16px  |
| xl      | 20px  |
| 2xl     | 32px  |

---

## Rules
1. Dark mode only — no light mode toggle needed
2. No gradients anywhere
3. No box-shadows (flat design)
4. Border-radius max 10px (cards), 6px (inputs/buttons), 4px (badges)
5. All numbers formatted: prices 2dp, percentages 1dp, lot sizes 2dp
6. Positive P&L always green, negative always red — never neutral gray
7. "LONG" always green badge, "SHORT" always red badge
8. Section titles always uppercase + letter-spaced
9. Use JetBrains Mono for all numeric/price data fields
10. Loading states: pulse animation on skeleton, same bg color as card
