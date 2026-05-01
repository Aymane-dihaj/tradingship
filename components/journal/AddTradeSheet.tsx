'use client'
import { useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { useAddTrade } from '../../lib/queries'
import type { Trade } from '../../types'

interface AddTradeSheetProps {
  open: boolean
  onClose: () => void
}

type Outcome = 'TP' | 'SL' | 'BE' | 'MANUAL'

const EMPTY = {
  date: '',
  direction: 'LONG' as 'LONG' | 'SHORT',
  outcome: 'TP' as Outcome,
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

  // Auto-derive P&L (from outcome) and R:R (planned).
  // 1 lot XAUUSD = 100 oz, so $1 price move = $100 per lot.
  useEffect(() => {
    const entry = parseFloat(form.entry)
    const sl = parseFloat(form.sl)
    const tp = parseFloat(form.tp)
    const lot = parseFloat(form.lot_size)
    if (![entry, sl, tp, lot].every(Number.isFinite)) return

    const dir = form.direction === 'LONG' ? 1 : -1
    const risk = Math.abs(entry - sl)
    const reward = Math.abs(tp - entry)
    const rr = risk > 0 ? reward / risk : 0

    setForm(f => {
      let pnl = f.pnl
      if (f.outcome === 'TP')      pnl = ((tp - entry) * dir * lot * 100).toFixed(2)
      else if (f.outcome === 'SL') pnl = ((sl - entry) * dir * lot * 100).toFixed(2)
      else if (f.outcome === 'BE') pnl = '0.00'
      // MANUAL leaves pnl untouched.
      return { ...f, pnl, rr: rr.toFixed(2) }
    })
  }, [form.entry, form.sl, form.tp, form.lot_size, form.direction, form.outcome])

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
    const now = new Date()
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    set('date', `${yyyy}-${mm}-${dd}`)
  }

  const pnlNum = parseFloat(form.pnl)
  const pnlColor = !Number.isFinite(pnlNum) ? '#F0F0F0' : pnlNum > 0 ? '#22C55E' : pnlNum < 0 ? '#EF4444' : '#888'

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="bg-[#161616] border-[#2A2A2A] text-[#F0F0F0] min-w-[580px]!">
        <SheetHeader>
          <SheetTitle className="text-[#F0F0F0]">Add Trade</SheetTitle>
        </SheetHeader>
        <form onSubmit={submit} className="flex flex-col gap-4 mt-6 px-6 py-3 overflow-y-auto max-h-[calc(100vh-100px)]">
          <div>
            <label className={labelCls}>Date</label>
            <input type="date" className={inputCls} value={form.date} onChange={e => set('date', e.target.value)} required />
            <button
              type="button"
              onClick={fillTodayDate}
              className="mt-2 bg-[#1E1E1E] border border-[#2A2A2A] text-[#888] rounded-[6px] px-[14px] py-[6px] text-[11px] font-medium hover:border-[#D4A843] hover:text-[#D4A843] transition-colors cursor-pointer"
            >
              Use today
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Direction</label>
              <select className={inputCls} value={form.direction} onChange={e => set('direction', e.target.value)}>
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Outcome</label>
              <select className={inputCls} value={form.outcome} onChange={e => set('outcome', e.target.value)}>
                <option value="TP">TP hit (win)</option>
                <option value="SL">SL hit (loss)</option>
                <option value="BE">Breakeven</option>
                <option value="MANUAL">Manual P&L</option>
              </select>
            </div>
          </div>

          {([
            ['entry', 'Entry Price'], ['sl', 'Stop Loss'], ['tp', 'Take Profit'], ['lot_size', 'Lot Size'],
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>P&L (USD)</label>
              <input
                type="number" step="any"
                className={inputCls}
                style={{ color: pnlColor }}
                value={form.pnl}
                onChange={e => set('pnl', e.target.value)}
                readOnly={form.outcome !== 'MANUAL'}
                required
              />
            </div>
            <div>
              <label className={labelCls}>R:R Ratio</label>
              <input
                type="number" step="any"
                className={inputCls}
                value={form.rr}
                onChange={e => set('rr', e.target.value)}
                readOnly
                required
              />
            </div>
          </div>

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
