'use client'
import { useQueryClient } from '@tanstack/react-query'
import { leaveDemoAction } from '../../app/demo/actions'
import { demoTrades } from '../../lib/demo-trades'

const ghost = 'border border-[#3A2E00] text-[#D4A843] rounded-[6px] px-[10px] py-[4px] text-[12px] hover:border-[#D4A843] transition-colors cursor-pointer whitespace-nowrap'

export function DemoBanner() {
  const qc = useQueryClient()

  function reset() {
    demoTrades.reset()
    qc.invalidateQueries({ queryKey: ['trades', 'demo'] })
  }

  return (
    <div role="note" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2 bg-[#1A1500] border-b border-[#3A2E00] flex-shrink-0">
      <p className="text-[12px] text-[#888]">
        <span className="text-[#D4A843] font-medium">Demo data.</span> These trades are invented. Your changes stay in this browser.
      </p>
      <form action={leaveDemoAction} className="flex items-center gap-2">
        <button type="button" onClick={reset} className={ghost}>Reset</button>
        <button type="submit" name="to" value="login" className={ghost}>Leave demo</button>
        <button
          type="submit" name="to" value="signup"
          className="bg-[#D4A843] text-[#0A0800] rounded-[6px] px-[10px] py-[5px] text-[12px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer whitespace-nowrap"
        >
          Sign up
        </button>
      </form>
    </div>
  )
}
