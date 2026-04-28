'use client'
import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { useAddTrade } from '../../lib/queries'
import type { Trade } from '../../types'

interface AddTradeSheetProps {
  open: boolean
  onClose: () => void
}

const EMPTY = {
  date: '', direction: 'LONG' as 'LONG' | 'SHORT',
  entry: '', sl: '', tp: '', lot_size: '', pnl: '', rr: '', notes: '',
}

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

export function AddTradeSheet({ open, onClose }: AddTradeSheetProps) {
  const [form, setForm] = useState(EMPTY)
  const add = useAddTrade()

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const trade: Omit<Trade, 'id' | 'created_at'> = {
      date: form.date,
      direction: form.direction,
      entry: parseFloat(form.entry),
      sl: parseFloat(form.sl),
      tp: parseFloat(form.tp),
      lot_size: parseFloat(form.lot_size),
      pnl: parseFloat(form.pnl),
      rr: parseFloat(form.rr),
      notes: form.notes || null,
    }
    await add.mutateAsync(trade)
    setForm(EMPTY)
    onClose()
  }

  const fillTodayDate = () => {
    
  }

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="bg-[#161616] border-[#2A2A2A] text-[#F0F0F0] min-w-[580px]! ">
        <SheetHeader>
          <SheetTitle className="text-[#F0F0F0]">Add Trade</SheetTitle>
        </SheetHeader>
        <form onSubmit={submit} className="flex flex-col gap-4 mt-6 px-6 py-3 overflow-y-auto max-h-[calc(100vh-100px)]">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className={labelCls}>Date</label>
              <input type="date" className={inputCls} value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
             <button
             onClick={fillTodayDate}
            className="bg-blue-500/50 text-white font-mono rounded-[6px] py-2 text-[13px] font-medium  transition-colors cursor-pointer disabled:opacity-50"
          >
            use today date
          </button>
            <div>
              <label className={labelCls}>Direction</label>
              <select className={inputCls} value={form.direction} onChange={e => set('direction', e.target.value)}>
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </div>
          </div>
          {([
            ['entry', 'Entry Price'], ['sl', 'Stop Loss'], ['tp', 'Take Profit'],
            ['lot_size', 'Lot Size'], ['pnl', 'P&L (USD)'], ['rr', 'R:R Ratio'],
          ] as [string, string][]).map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <input
                type="number" step="any" className={inputCls}
                value={(form as Record<string, string>)[key]}
                onChange={e => set(key, e.target.value)}
                required
              />
            </div>
          ))}
          <div>
            <label className={labelCls}>Notes</label>
            <textarea className={`${inputCls} resize-none h-16`} value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <button
            type="submit"
            disabled={add.isPending}
            className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50"
          >
            {add.isPending ? 'Adding…' : 'Add Trade'}
          </button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
