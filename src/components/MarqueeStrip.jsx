export default function MarqueeStrip({ text, speed = 30 }) {
  const content =
    text ||
    'PREMIUM QUALITY • CUSTOM DESIGNS • STREETWEAR CULTURE • MADE FOR MEN • YOUR VISION • '

  const repeated = `${content} ${content}`

  return (
    <div
      className="w-full overflow-hidden bg-[#0D0D0D] border-y border-border-brand"
      style={{ height: '56px' }}
      aria-hidden="true"
    >
      <div
        className="flex items-center h-full whitespace-nowrap"
        style={{
          animation: `marquee ${speed}s linear infinite`,
          width: 'max-content',
        }}
      >
        <span
          className="font-display text-gold tracking-widest text-sm px-4"
          style={{ letterSpacing: '0.15em' }}
        >
          {repeated}
        </span>
        <span
          className="font-display text-gold tracking-widest text-sm px-4"
          style={{ letterSpacing: '0.15em' }}
        >
          {repeated}
        </span>
      </div>
    </div>
  )
}
