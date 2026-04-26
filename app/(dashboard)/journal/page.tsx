'use client'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Topbar } from '../../../components/layout/Topbar'
import { TradeTable } from '../../../components/journal/TradeTable'
import { AddTradeSheet } from '../../../components/journal/AddTradeSheet'
import { useTrades } from '../../../lib/queries'

export default function JournalPage() {
  const { data: trades = [], isLoading } = useTrades()
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <div>
      <Topbar title="Trade Journal" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">All Trades</p>
            <button
              onClick={() => setSheetOpen(true)}
              className="flex items-center gap-1 bg-[#D4A843] text-[#0A0800] rounded-[6px] px-[14px] py-[7px] text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
            >
              <Plus size={13} />
              Add Trade
            </button>
          </div>
          {isLoading ? (
            <div className="h-40 bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <TradeTable trades={trades} />
          )}
        </div>
      </div>
      <AddTradeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  )
}
