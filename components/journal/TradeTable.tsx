import { TradeRow } from './TradeRow'
import type { Trade } from '../../types'

const HEADERS = ['Date', 'Dir', 'Entry', 'SL', 'TP', 'Lots', 'P&L', 'RR', 'Notes', '']

export function TradeTable({ trades }: { trades: Trade[] }) {
  if (trades.length === 0) {
    return <p className="text-[13px] text-[#555] py-8 text-center">No trades yet. Add your first trade.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#2A2A2A]">
            {HEADERS.map(h => (
              <th key={h} className="py-2 px-3 text-left text-[11px] font-medium text-[#555] uppercase tracking-widest whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trades.map(t => <TradeRow key={t.id} trade={t} />)}
        </tbody>
      </table>
    </div>
  )
}
