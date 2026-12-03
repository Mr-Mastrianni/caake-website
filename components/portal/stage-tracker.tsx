import { LIQUID_BG } from '@/lib/liquid'
import { STAGES, stageIndex } from '@/lib/stages'
import { cn } from '@/lib/utils'

// A liquid-filled tube showing which of the 8 stages the client is in.
export function StageTracker({ stage }: { stage: string }) {
  const i = stageIndex(stage)
  const pct = ((i + 0.5) / STAGES.length) * 100
  return (
    <section className="card p-6" aria-label="Project progress">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="font-block text-xl uppercase">
          You’re at: <span className="text-gold">{STAGES[i].label}</span>
        </h2>
        <span className="text-sm text-white/50">
          Stage {i + 1} of {STAGES.length}
        </span>
      </div>
      <div
        className="h-6 rounded-full bg-white/10 border border-white/10 overflow-hidden"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STAGES.length}
        aria-valuenow={i + 1}
        aria-valuetext={STAGES[i].label}
      >
        <div
          className="liquid-tube-fill h-full rounded-full stage-fill"
          style={{ width: `${pct}%`, backgroundImage: LIQUID_BG.gold, backgroundColor: '#D4AF37' }}
        />
      </div>
      <ol className="mt-4 grid grid-cols-4 md:grid-cols-8 gap-2 text-[11px] md:text-xs">
        {STAGES.map((s, n) => (
          <li
            key={s.id}
            className={cn(
              'text-center leading-tight',
              n < i && 'text-gold/80',
              n === i && 'text-white font-semibold',
              n > i && 'text-white/35',
            )}
          >
            {n < i ? '✓ ' : ''}
            {s.label}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-white/70">{STAGES[i].blurb}</p>
    </section>
  )
}
