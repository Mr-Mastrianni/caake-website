import { cn } from '@/lib/utils'

// Gear outline (24 teeth) drawn once, used as a slowly turning ring behind the logo.
function gearPath(teeth = 24, rOuter = 98, rInner = 90) {
  const steps = teeth * 4
  const pts: string[] = []
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const r = i % 4 < 2 ? rOuter : rInner
    pts.push(`${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

const GEAR = gearPath()

export function AnimatedLogo({ className }: { className?: string }) {
  return (
    <div className={cn('logo-stage relative aspect-square', className)}>
      <div className="logo-glow absolute inset-[12%] rounded-full bg-gold/30 blur-3xl" aria-hidden="true" />
      <svg viewBox="0 0 200 200" className="logo-gear absolute inset-0 w-full h-full" aria-hidden="true">
        <path d={GEAR} fill="none" stroke="#D4AF37" strokeOpacity=".55" strokeWidth="2" />
        <circle cx="100" cy="100" r="84" fill="none" stroke="#D4AF37" strokeOpacity=".25" strokeWidth="1" strokeDasharray="2 6" />
      </svg>
      <svg viewBox="0 0 200 200" className="logo-gear-rev absolute inset-[9%] w-[82%] h-[82%]" aria-hidden="true">
        <circle cx="100" cy="100" r="96" fill="none" stroke="#F4D03F" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="14 10" />
      </svg>
      <img
        src="/logocaake.png"
        alt="C.A.A.K.E. logo"
        className="logo-img absolute inset-[14%] w-[72%] h-[72%] object-contain drop-shadow-2xl"
      />
    </div>
  )
}
