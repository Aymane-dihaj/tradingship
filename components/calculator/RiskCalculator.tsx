'use client'
import { useState } from 'react'
import { calcRisk, validateCalc } from '../../lib/calculator'

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] font-mono outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

function Output({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-[#9A7A20] uppercase tracking-widest mb-1">{label}</p>
      <p className="text-[18px] font-medium text-[#D4A843] font-mono">{value}</p>
    </div>
  )
}

const FIELDS = [
  { key: 'balance', label: 'Account Balance (USD)', step: 'any', placeholder: '10000.00' },
  { key: 'riskPct', label: 'Risk %', step: '0.1', placeholder: '1.0' },
  { key: 'entry', label: 'Entry Price (XAUUSD)', step: '0.01', placeholder: '2341.50' },
  { key: 'sl', label: 'Stop Loss (XAUUSD)', step: '0.01', placeholder: '2331.50' },
  { key: 'tp', label: 'Take Profit (optional)', step: '0.01', placeholder: '2361.50' },
] as const

type Form = Record<(typeof FIELDS)[number]['key'], string>

export function RiskCalculator() {
  const [form, setForm] = useState<Form>({ balance: '', riskPct: '1', entry: '', sl: '', tp: '' })
  const [submitted, setSubmitted] = useState<Form | null>(null)

  const input = submitted && {
    balance: parseFloat(submitted.balance),
    riskPct: parseFloat(submitted.riskPct),
    entry: parseFloat(submitted.entry),
    sl: parseFloat(submitted.sl),
    tp: submitted.tp ? parseFloat(submitted.tp) : undefined,
  }
  const error = input && validateCalc(input)
  const result = input && !error ? calcRisk(input) : null

  function change(key: keyof Form, value: string) {
    setForm(f => ({ ...f, [key]: value }))
    setSubmitted(null) // Never show a size that does not match the inputs.
  }

  return (
    <form
      noValidate
      onSubmit={e => { e.preventDefault(); setSubmitted(form) }}
      className="max-w-md flex flex-col gap-4"
    >
      {FIELDS.map(({ key, label, step, placeholder }) => (
        <div key={key}>
          <label htmlFor={`calc-${key}`} className={labelCls}>{label}</label>
          <input
            id={`calc-${key}`} type="number" step={step} className={inputCls}
            placeholder={placeholder} value={form[key]} onChange={e => change(key, e.target.value)}
          />
        </div>
      ))}

      <button
        type="submit"
        className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
      >
        Calculate
      </button>

      {error && <p role="alert" className="text-[13px] text-[#EF4444]">{error}</p>}

      {result && result.lotSize === 0 && (
        <p role="alert" className="text-[13px] text-[#F59E0B]">
          This risk is too small for the minimum 0.01 lot. Use a closer stop or a higher risk.
        </p>
      )}

      {result && result.lotSize > 0 && (
        <div className="bg-[#1A1500] border border-[#3A2E00] rounded-lg p-[12px_14px] grid grid-cols-2 gap-4">
          <Output label="Lot Size" value={result.lotSize.toFixed(2)} />
          <Output label="Dollar Risk" value={`$${result.dollarRisk.toFixed(2)}`} />
          {result.reward !== null && <Output label="Reward" value={`$${result.reward.toFixed(2)}`} />}
          {result.rr !== null && <Output label="R:R" value={result.rr.toFixed(2)} />}
        </div>
      )}
    </form>
  )
}
