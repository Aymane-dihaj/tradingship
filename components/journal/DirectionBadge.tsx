interface DirectionBadgeProps {
  direction: 'LONG' | 'SHORT'
}

export function DirectionBadge({ direction }: DirectionBadgeProps) {
  const isLong = direction === 'LONG'
  return (
    <span
      className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
      style={{
        color: isLong ? '#22C55E' : '#EF4444',
        background: isLong ? '#0F2A1A' : '#2A0F0F',
      }}
    >
      {direction}
    </span>
  )
}
