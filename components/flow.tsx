'use client'

import { Check } from 'lucide-react'
import { LIQUID_BG } from '@/lib/liquid'
import { cn } from '@/lib/utils'

// Shared pieces for step-by-step "liquid" flows (portal onboarding).

export function Chip({ label, on, onClick, big }: { label: string; on: boolean; onClick: () => void; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        'relative overflow-hidden rounded-xl border text-left transition-all duration-300 active:scale-[0.97]',
        big ? 'px-5 py-4 text-base md:text-lg font-semibold' : 'px-4 py-2.5 text-sm',
        on
          ? 'border-gold bg-gold/15 text-white shadow-[0_0_24px_rgba(212,175,55,0.25)]'
          : 'border-white/15 bg-white/5 text-white/80 hover:border-gold/50 hover:bg-white/10',
      )}
    >
      <span className="relative z-10 flex items-center gap-2">
        <span
          className={cn(
            'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border transition-all',
            on ? 'border-gold bg-gold text-midnight scale-110' : 'border-white/30',
          )}
          aria-hidden="true"
        >
          {on && <Check size={13} strokeWidth={3} />}
        </span>
        {label}
      </span>
    </button>
  )
}

export const fieldClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-lg text-white placeholder-white/30 transition focus:border-gold focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-gold/15'

export function ProgressTube({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="mb-8">
      <div className="flex justify-between text-xs text-white/55 mb-2">
        <span>{label}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div
        className="h-4 rounded-full bg-white/10 border border-white/10 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label={label}
      >
        <div className="liquid-tube-fill h-full rounded-full" style={{ width: `${pct}%`, backgroundImage: LIQUID_BG.gold, backgroundColor: '#D4AF37' }} />
      </div>
    </div>
  )
}

const BURST = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  const d = 120 + (i % 3) * 40
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: (i % 2 ? 1 : -1) * (180 + i * 20), bolt: i % 3 === 0, delay: 0.6 + (i % 4) * 0.05 }
})

/** Animated check that draws itself while nuts & bolts burst outward. */
export function SuccessBurst() {
  return (
    <div className="relative mx-auto mb-8 h-36 w-36">
      {BURST.map((b, i) => (
        <span
          key={i}
          className="burst-piece"
          style={{ '--bx': `${b.x}px`, '--by': `${b.y}px`, '--br': `${b.r}deg`, '--bd': `${b.delay}s` } as React.CSSProperties}
        >
          {b.bolt ? (
            <svg width="22" height="22" viewBox="0 0 20 28" aria-hidden="true">
              <polygon points="10,1 17,4.5 17,10 10,13 3,10 3,4.5" fill="#F4D03F" />
              <rect x="7" y="11" width="6" height="16" rx="1.5" fill="#D4AF37" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <polygon points="10,1 18,5.5 18,14.5 10,19 2,14.5 2,5.5" fill="#D4AF37" />
              <circle cx="10" cy="10" r="3.6" fill="#0A0A0F" />
            </svg>
          )}
        </span>
      ))}
      <svg viewBox="0 0 120 120" className="check-draw relative h-full w-full" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="rgba(212,175,55,0.12)" stroke="#D4AF37" strokeWidth="5" />
        <path d="M36 62 L53 78 L86 44" fill="none" stroke="#F4D03F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
