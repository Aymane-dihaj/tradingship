'use client'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { dailyPnl, monthGrid, shiftMonth } from '../../lib/calendar'
import type { Trade } from '../../types'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function money(v: number): string {
  return `${v < 0 ? '-' : '+'}$${Math.abs(v).toFixed(2)}`
}

// Phone cells are too narrow for cents.
function shortMoney(v: number): string {
  return `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(0)}`
}

function colors(pnl: number) {
  if (pnl > 0) return { color: '#22C55E', background: '#0F2A1A' }
  if (pnl < 0) return { color: '#EF4444', background: '#2A0F0F' }
  return { color: '#888', background: '#1E1E1E' }
}

export function PnlCalendar({ trades }: { trades: Trade[] }) {
  const latest = trades.reduce((max, t) => (t.date > max ? t.date : max), '')
  const [month, setMonth] = useState(latest.slice(0, 7))
  const days = dailyPnl(trades)
  const total = [...days].filter(([d]) => d.startsWith(month)).reduce((sum, [, d]) => sum + d.pnl, 0)
  const title = new Date(`${month}-01T00:00:00Z`)
    .toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const navCls = 'text-[#888] hover:text-[#D4A843] transition-colors cursor-pointer p-1'

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">P&L Calendar</p>
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-mono text-[12px]" style={{ color: colors(total).color }}>{money(total)}</span>
          <button type="button" aria-label="Previous month" className={navCls} onClick={() => setMonth(m => shiftMonth(m, -1))}>
            <ChevronLeft size={14} />
          </button>
          <span className="text-[#F0F0F0] min-w-[120px] text-center">{title}</span>
          <button type="button" aria-label="Next month" className={navCls} onClick={() => setMonth(m => shiftMonth(m, 1))}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map(d => <span key={d} className="text-[10px] text-[#555] uppercase text-center pb-1">{d}</span>)}
        {monthGrid(month).map((date, i) => {
          if (!date) return <div key={i} />
          const day = days.get(date)
          const style = day ? colors(day.pnl) : { color: '#555', background: '#1A1A1A' }
          return (
            <div key={date} data-date={date} className="rounded-[4px] h-[54px] p-[6px] flex flex-col justify-between" style={style}>
              <span className="text-[10px] opacity-70">{Number(date.slice(8))}</span>
              {day && (
                <span className="font-mono text-[11px] truncate" title={`${day.count} trade${day.count > 1 ? 's' : ''}`}>
                  <span className="sm:hidden">{shortMoney(day.pnl)}</span>
                  <span className="hidden sm:inline">{money(day.pnl)}</span>
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
