'use client'
import { Trash2 } from 'lucide-react'
import { DirectionBadge } from './DirectionBadge'
import { useDeleteTrade } from '../../lib/queries'
import type { Trade } from '../../types'

export function TradeRow({ trade }: { trade: Trade }) {
  const del = useDeleteTrade()
  const pnlColor = trade.pnl >= 0 ? '#22C55E' : '#EF4444'
  const pnlStr = trade.pnl >= 0 ? `+$${trade.pnl.toFixed(2)}` : `-$${Math.abs(trade.pnl).toFixed(2)}`

  return (
    <tr className="border-b border-[#222] hover:bg-[#1A1A1A] transition-colors">
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.date}</td>
      <td className="py-2 px-3"><DirectionBadge direction={trade.direction} /></td>
      <td className="py-2 px-3 text-[13px] text-[#F0F0F0] font-mono">{Number(trade.entry).toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{Number(trade.sl).toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{Number(trade.tp).toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{Number(trade.lot_size).toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] font-medium font-mono" style={{ color: pnlColor }}>{pnlStr}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{Number(trade.rr).toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#555] max-w-[160px] truncate">{trade.notes ?? '—'}</td>
      <td className="py-2 px-3">
        <button
          onClick={() => del.mutate(trade.id)}
          disabled={del.isPending}
          className="text-[#555] hover:text-[#EF4444] transition-colors cursor-pointer"
        >
          <Trash2 size={13} />
        </button>
      </td>
    </tr>
  )
}
