'use client'
import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { useAddTrade, useUpdateTrade } from '../../lib/queries'
import { deriveTrade, type Outcome } from '../../lib/trade-form'
import type { Trade } from '../../types'

interface TradeSheetProps {
  trade?: Trade | null // Set to edit an existing trade.
  open: boolean
  onClose: () => void
}

const EMPTY = {
  date: '',
  direction: 'LONG' as 'LONG' | 'SHORT',
  outcome: 'TP' as Outcome,
  entry: '', sl: '', tp: '', lot_size: '', pnl: '', notes: '',
}

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

// Edits start as manual P&L, so the saved result is never recalculated by surprise.
function toForm(t: Trade): typeof EMPTY {
  return {
    date: t.date, direction: t.direction, outcome: 'MANUAL',
    entry: String(t.entry), sl: String(t.sl), tp: String(t.tp),
    lot_size: String(t.lot_size), pnl: String(t.pnl), notes: t.notes ?? '',
  }
}

export function TradeSheet({ trade: editing, open, onClose }: TradeSheetProps) {
  const [form, setForm] = useState(() => editing ? toForm(editing) : EMPTY)
  const add = useAddTrade()
  const update = useUpdateTrade()
  const save = editing ? update : add
  const [showError, setShowError] = useState(false)

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  const { pnl, rr } = deriveTrade(form)

  // Start manual P&L from the value already on screen.
  function setOutcome(outcome: Outcome) {
    setForm(f => ({ ...f, outcome, pnl: deriveTrade(f).pnl }))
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
      pnl: parseFloat(pnl),
      rr: parseFloat(rr),
      notes: form.notes || null,
    }
    try {
      if (editing) await update.mutateAsync({ id: editing.id, ...trade })
      else await add.mutateAsync(trade)
    } catch {
      setShowError(true)
      return // Keep the input, so the user can try again.
    }
    setForm(EMPTY)
    onClose()
  }

  function close() {
    // Hide the error, but never reset the save: a running one could be sent twice.
    setShowError(false)
    onClose()
  }

  const fillTodayDate = () => {
    const now = new Date()
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    set('date', `${yyyy}-${mm}-${dd}`)
  }

  const pnlNum = parseFloat(pnl)
  const pnlColor = !Number.isFinite(pnlNum) ? '#F0F0F0' : pnlNum > 0 ? '#22C55E' : pnlNum < 0 ? '#EF4444' : '#888'

  return (
    <Sheet open={open} onOpenChange={v => !v && close()}>
      <SheetContent className="bg-[#161616] border-[#2A2A2A] text-[#F0F0F0] w-full! sm:min-w-[580px]!">
        <SheetHeader>
          <SheetTitle className="text-[#F0F0F0]">{editing ? 'Edit Trade' : 'Add Trade'}</SheetTitle>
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
              <select className={inputCls} value={form.outcome} onChange={e => setOutcome(e.target.value as Outcome)}>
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
                value={pnl}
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
                value={rr}
                readOnly
                required
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Notes</label>
            <textarea className={`${inputCls} resize-none h-16`} value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {showError && save.isError && (
            <p role="alert" className="text-[13px] text-[#EF4444]">
              Could not save the trade: {save.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={save.isPending}
            className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50"
          >
            {save.isPending ? 'Saving…' : editing ? 'Save Changes' : 'Add Trade'}
          </button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
