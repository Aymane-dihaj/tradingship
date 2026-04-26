'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { Trade } from '../../types'

export function DirectionChart({ trades }: { trades: Trade[] }) {
  const longs = trades.filter(t => t.direction === 'LONG').length
  const shorts = trades.filter(t => t.direction === 'SHORT').length
  const data = [
    { name: 'LONG', value: longs },
    { name: 'SHORT', value: shorts },
  ]

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Long vs Short</p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value" paddingAngle={3}>
            <Cell fill="#22C55E" />
            <Cell fill="#EF4444" />
          </Pie>
          <Tooltip
            contentStyle={{ background: '#161616', border: '1px solid #2A2A2A', borderRadius: 6, fontSize: 12 }}
            formatter={(v, name) => [v, name]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={v => <span style={{ color: '#888', fontSize: 12 }}>{v}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
