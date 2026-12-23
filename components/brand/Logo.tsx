// The T anchor. Same shape as app/icon.svg, app/favicon.ico and app/apple-icon.png.
const MARK = 'M5 2h22v5.5h-8.25v17.08A9 9 0 0 0 25 16h5.5a14.5 14.5 0 0 1-29 0H7a9 9 0 0 0 6.25 8.58V7.5H5z'

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-[10px] leading-none text-[#D4A843]">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d={MARK} />
      </svg>
      <span className="font-mono uppercase tracking-[0.16em]" style={{ fontSize: Math.round(size * 0.58) }}>
        Tradingship
      </span>
    </span>
  )
}
