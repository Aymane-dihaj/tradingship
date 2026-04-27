interface OhlcData {
  open: number
  high: number
  low: number
  close: number
}

export function OhlcRow({ ohlc }: { ohlc: OhlcData | null }) {
  if (!ohlc) return <div className="h-5" />
  return (
    <div className="flex gap-4 font-['JetBrains_Mono',monospace] text-[12px] h-5 items-center">
      <span className="text-[#555]">O: <span className="text-[#F0F0F0]">{ohlc.open.toFixed(2)}</span></span>
      <span className="text-[#555]">H: <span className="text-[#22C55E]">{ohlc.high.toFixed(2)}</span></span>
      <span className="text-[#555]">L: <span className="text-[#EF4444]">{ohlc.low.toFixed(2)}</span></span>
      <span className="text-[#555]">C: <span className="text-[#F0F0F0]">{ohlc.close.toFixed(2)}</span></span>
    </div>
  )
}
