'use client'
import { useState } from 'react'
import { calcRisk } from '../../lib/calculator'
import type { CalcResult } from '../../lib/calculator'

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] font-mono outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

export function RiskCalculator() {
  const [balance, setBalance] = useState('')
  const [riskPct, setRiskPct] = useState('1')
  const [entry, setEntry] = useState('')
  const [sl, setSl] = useState('')
  const [result, setResult] = useState<CalcResult | null | undefined>(undefined)

  function calculate() {
    setResult(calcRisk({
      balance: parseFloat(balance),
      riskPct: parseFloat(riskPct),
      entry: parseFloat(entry),
      sl: parseFloat(sl),
    }))
  }

  return (
    <div className="max-w-md flex flex-col gap-4">
      <div>
        <label className={labelCls}>Account Balance (USD)</label>
        <input type="number" className={inputCls} placeholder="10000.00" value={balance} onChange={e => setBalance(e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Risk %</label>
        <input type="number" step="0.1" className={inputCls} placeholder="1.0" value={riskPct} onChange={e => setRiskPct(e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Entry Price (XAUUSD)</label>
        <input type="number" step="0.01" className={inputCls} placeholder="2341.50" value={entry} onChange={e => setEntry(e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Stop Loss (XAUUSD)</label>
        <input type="number" step="0.01" className={inputCls} placeholder="2331.50" value={sl} onChange={e => setSl(e.target.value)} />
      </div>

      <button
        onClick={calculate}
        className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
      >
        Calculate
      </button>

      {result === null && (
        <p className="text-[13px] text-[#EF4444]">Entry and stop loss cannot be the same price.</p>
      )}

      {result && (
        <div className="bg-[#1A1500] border border-[#3A2E00] rounded-lg p-[12px_14px] grid grid-cols-2 gap-4">
          <div>
            <p className="text-[11px] text-[#9A7A20] uppercase tracking-widest mb-1">Lot Size</p>
            <p className="text-[18px] font-medium text-[#D4A843] font-mono">{result.lotSize.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#9A7A20] uppercase tracking-widest mb-1">Dollar Risk</p>
            <p className="text-[18px] font-medium text-[#D4A843] font-mono">${result.dollarRisk.toFixed(2)}</p>
          </div>
        </div>
      )}
    </div>
  )
}
