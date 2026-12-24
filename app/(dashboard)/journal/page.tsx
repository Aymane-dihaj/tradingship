'use client'
import { useState } from 'react'
import { Download, Plus } from 'lucide-react'
import { Topbar } from '../../../components/layout/Topbar'
import { JournalFilters } from '../../../components/journal/JournalFilters'
import { TradeTable } from '../../../components/journal/TradeTable'
import { TradeSheet } from '../../../components/journal/TradeSheet'
import { filterTrades, NO_FILTERS, toCsv } from '../../../lib/journal'
import { useTrades } from '../../../lib/queries'
import type { Trade } from '../../../types'

function downloadCsv(trades: Trade[]) {
  const url = URL.createObjectURL(new Blob(['﻿' + toCsv(trades)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'tradingship-trades.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function JournalPage() {
  const { data: trades = [], isLoading, error } = useTrades()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Trade | null>(null)
  const [openEdit, setOpenEdit] = useState<number | null>(null)
  const [editKey, setEditKey] = useState(0)
  const visible = filterTrades(trades, filters)

  function edit(trade: Trade) {
    setEditing(trade)
    // A new key remounts the form, so an abandoned edit is not shown again.
    setEditKey(editKey + 1)
    setOpenEdit(editKey + 1)
  }

  return (
    <div>
      <Topbar title="Trade Journal" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">
              {visible.length === trades.length ? 'All Trades' : `${visible.length} of ${trades.length} Trades`}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadCsv(visible)}
                disabled={visible.length === 0}
                className="flex items-center gap-1 border border-[#2A2A2A] text-[#888] rounded-[6px] px-[14px] py-[7px] text-[13px] hover:border-[#D4A843] hover:text-[#D4A843] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Download size={13} />
                Export CSV
              </button>
              <button
                onClick={() => setAddOpen(true)}
                className="flex items-center gap-1 bg-[#D4A843] text-[#0A0800] rounded-[6px] px-[14px] py-[7px] text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
              >
                <Plus size={13} />
                Add Trade
              </button>
            </div>
          </div>
          <JournalFilters filters={filters} onChange={setFilters} />
          {isLoading ? (
            <div className="h-40 bg-[#1E1E1E] rounded animate-pulse" />
          ) : error ? (
            <p role="alert" className="text-[13px] text-[#EF4444] py-8 text-center">Could not load trades: {error.message}</p>
          ) : (
            <TradeTable trades={visible} onEdit={edit} />
          )}
        </div>
      </div>
      <TradeSheet open={addOpen} onClose={() => setAddOpen(false)} />
      {editing && (
        <TradeSheet
          key={editKey}
          trade={editing}
          open={openEdit === editKey}
          // A slow save from an earlier edit must not close the current one.
          onClose={() => setOpenEdit(current => (current === editKey ? null : current))}
        />
      )}
    </div>
  )
}
