'use client'
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { DirectionBadge } from './DirectionBadge'
import { useDeleteTrade } from '../../lib/queries'
import type { Trade } from '../../types'

export function TradeRow({ trade, onEdit }: { trade: Trade; onEdit: (trade: Trade) => void }) {
  const del = useDeleteTrade()
  const [confirming, setConfirming] = useState(false)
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
        <div className="flex items-center gap-3 justify-end">
          <button
            type="button" aria-label="Edit trade" onClick={() => onEdit(trade)}
            className="text-[#555] hover:text-[#D4A843] transition-colors cursor-pointer"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            aria-label={confirming ? 'Confirm delete' : 'Delete trade'}
            onClick={() => confirming ? del.mutate(trade.id) : setConfirming(true)}
            onBlur={() => setConfirming(false)}
            disabled={del.isPending}
            className="text-[#555] hover:text-[#EF4444] transition-colors cursor-pointer text-[11px]"
          >
            {confirming ? <span className="text-[#EF4444]">Delete?</span> : <Trash2 size={13} />}
          </button>
        </div>
      </td>
    </tr>
  )
}
