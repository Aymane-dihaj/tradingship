'use client'
import { NO_FILTERS, type TradeFilters } from '../../lib/journal'

const cls = "bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[6px] text-[12px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"

interface Props {
  filters: TradeFilters
  onChange: (filters: TradeFilters) => void
}

export function JournalFilters({ filters, onChange }: Props) {
  const set = (patch: Partial<TradeFilters>) => onChange({ ...filters, ...patch })
  const active = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS)
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <select aria-label="Direction" className={cls} value={filters.direction}
        onChange={e => set({ direction: e.target.value as TradeFilters['direction'] })}>
        <option value="ALL">All directions</option>
        <option value="LONG">Long</option>
        <option value="SHORT">Short</option>
      </select>
      <select aria-label="Result" className={cls} value={filters.result}
        onChange={e => set({ result: e.target.value as TradeFilters['result'] })}>
        <option value="ALL">All results</option>
        <option value="WIN">Wins</option>
        <option value="LOSS">Losses</option>
        <option value="BE">Breakeven</option>
      </select>
      <input aria-label="From date" type="date" className={cls} value={filters.from} onChange={e => set({ from: e.target.value })} />
      <input aria-label="To date" type="date" className={cls} value={filters.to} onChange={e => set({ to: e.target.value })} />
      <input aria-label="Search notes" type="search" placeholder="Search notes" className={cls} value={filters.search} onChange={e => set({ search: e.target.value })} />
      {active && (
        <button type="button" onClick={() => onChange(NO_FILTERS)} className="text-[12px] text-[#888] hover:text-[#D4A843] cursor-pointer">
          Clear
        </button>
      )}
    </div>
  )
}
