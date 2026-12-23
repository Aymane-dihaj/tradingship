'use client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { sortByTime } from '../../lib/stats'
import type { Trade } from '../../types'

export function PnlChart({ trades }: { trades: Trade[] }) {
  const sorted = sortByTime(trades)
  const data = sorted.reduce<{ date: string; pnl: number }[]>((acc, t) => {
    const previous = acc.at(-1)?.pnl ?? 0
    acc.push({ date: t.date, pnl: parseFloat((previous + Number(t.pnl)).toFixed(2)) })
    return acc
  }, [])

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Cumulative P&L</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <CartesianGrid stroke="#1E1E1E" strokeDasharray="4 4" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
          <Tooltip
            contentStyle={{ background: '#161616', border: '1px solid #2A2A2A', borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: '#888' }}
            itemStyle={{ color: '#D4A843' }}
            formatter={(v) => [`$${Number(v).toFixed(2)}`, 'P&L']}
          />
          <Area type="monotone" dataKey="pnl" stroke="#D4A843" strokeWidth={2} fill="#D4A843" fillOpacity={0.08} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
