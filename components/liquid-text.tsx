import { LIQUID_BG } from '@/lib/liquid'
import { cn } from '@/lib/utils'

export type LiquidLine = { text: string; tone?: 'gold' | 'chrome' }

/**
 * Big block headline. Each word pops in, then fills with liquid (gold or chrome)
 * carrying floating nuts & bolts, then keeps sloshing. Pure CSS, so it renders on the
 * server and the words are always real, selectable, readable text.
 */
export function LiquidText({
  lines,
  as: Tag = 'h1',
  className,
  startDelay = 0,
  style,
}: {
  lines: LiquidLine[]
  as?: 'h1' | 'h2' | 'p' | 'span'
  className?: string
  startDelay?: number
  style?: React.CSSProperties
}) {
  let i = 0
  return (
    <Tag className={cn('liquid-headline font-block uppercase', Tag === 'span' && 'block', className)} style={style}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(' ').map((word, wi) => {
            const delay = startDelay + i++ * 0.14
            return (
              <span key={wi}>
                <span
                  className={cn('liquid-word', line.tone === 'gold' ? 'liquid-gold' : 'liquid-chrome')}
                  style={
                    {
                      '--d': `${delay}s`,
                      backgroundImage: LIQUID_BG[line.tone === 'gold' ? 'gold' : 'chrome'],
                    } as React.CSSProperties
                  }
                >
                  {word}
                </span>
                {wi < line.text.split(' ').length - 1 ? ' ' : ''}
              </span>
            )
          })}
          {li < lines.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
