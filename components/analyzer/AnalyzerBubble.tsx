const TAG_KEYWORDS = ['entry', 'stop loss', 'sl', 'take profit', 'tp', 'bias', 'bullish', 'bearish', 'resistance', 'support']

interface AnalyzerBubbleProps {
  text: string
  loading: boolean
}

function extractTags(text: string): string[] {
  const lower = text.toLowerCase()
  return TAG_KEYWORDS.filter(kw => lower.includes(kw))
}

export function AnalyzerBubble({ text, loading }: AnalyzerBubbleProps) {
  if (loading && !text) {
    return <div className="h-32 bg-[#1E1E1E] rounded animate-pulse" />
  }
  if (!text) return null

  return (
    <div
      className="rounded-[0_8px_8px_0] p-[12px_14px] text-[13px] text-[#888] leading-[1.7]"
      style={{
        background: '#161616',
        border: '1px solid #2A2A2A',
        borderLeft: '3px solid #D4A843',
      }}
    >
      <p className="whitespace-pre-wrap">{text}</p>
      {extractTags(text).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {extractTags(text).map(tag => (
            <span
              key={tag}
              className="text-[10px] px-[7px] py-[2px] rounded-[3px]"
              style={{ background: '#1A1500', color: '#D4A843' }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
