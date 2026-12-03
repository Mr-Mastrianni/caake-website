'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, Clock, Video, Target, Sparkles, Zap, CheckCircle } from 'lucide-react'
import { LiquidText } from '@/components/liquid-text'
import { LIQUID_BG } from '@/lib/liquid'
import { SITE } from '@/lib/site'
import { cn } from '@/lib/utils'

const HELP = [
  'More calls & bookings',
  'A new or better website',
  'Automatic follow-up with leads',
  'A custom app or client portal',
  'AI tools or staff AI training',
  'Not sure yet',
]
const INDUSTRIES = [
  'Home care',
  'Clinic or practice',
  'Recovery & behavioral health',
  'Wellness or med spa',
  'Professional services',
  'Food, retail or local shop',
  'Other',
]
const LEAKS = [
  'Missed calls go to voicemail',
  'Slow replies to inquiries',
  'Site is hard to use on a phone',
  'Booking takes too long',
  'No-shows',
  'Hard to find on Google',
  'Too much manual paperwork',
]
const TIMES = ['Morning', 'Afternoon', 'Evening']

const STEPS = ['What you need', 'Your business', 'Your leaks', 'Your contact']

const expect = [
  { icon: Target, title: 'A 15-minute call', body: 'How customers find you, how they book, and what happens after hours.' },
  { icon: Sparkles, title: 'A teardown in 2 business days', body: 'A short write-up or Loom video of every leak we find.' },
  { icon: Zap, title: 'One fixed price', body: 'To fix the biggest leak. Most first projects start at $1,500–$2,500.' },
  { icon: CheckCircle, title: 'Yours to keep', body: 'Use it with us, with someone else, or on your own. No hard sell.' },
]

type Form = {
  help: string[]
  company: string
  site: string
  industry: string
  leaks: string[]
  notes: string
  name: string
  email: string
  phone: string
  time: string
}

const empty: Form = {
  help: [],
  company: '',
  site: '',
  industry: '',
  leaks: [],
  notes: '',
  name: '',
  email: '',
  phone: '',
  time: '',
}

function Chip({
  label,
  on,
  onClick,
  big,
}: {
  label: string
  on: boolean
  onClick: () => void
  big?: boolean
}) {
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

function Field({
  id,
  label,
  ...rest
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-2 text-white/85">
        {label}
      </label>
      <input
        id={id}
        {...rest}
        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-lg text-white placeholder-white/30 transition focus:border-gold focus:bg-white/10 focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-gold/15"
      />
    </div>
  )
}

const BURST = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  const d = 120 + (i % 3) * 40
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: (i % 2 ? 1 : -1) * (180 + i * 20), bolt: i % 3 === 0, delay: 0.6 + (i % 4) * 0.05 }
})

function Nut({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <polygon points="10,1 18,5.5 18,14.5 10,19 2,14.5 2,5.5" fill="#D4AF37" />
      <circle cx="10" cy="10" r="3.6" fill="#0A0A0F" />
    </svg>
  )
}
function Bolt({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 28" aria-hidden="true">
      <polygon points="10,1 17,4.5 17,10 10,13 3,10 3,4.5" fill="#F4D03F" />
      <rect x="7" y="11" width="6" height="16" rx="1.5" fill="#D4AF37" />
      {[14, 17.5, 21, 24.5].map((y) => (
        <line key={y} x1="7" y1={y} x2="13" y2={y + 1.4} stroke="#0A0A0F" strokeOpacity=".5" strokeWidth="1" />
      ))}
    </svg>
  )
}

export default function BookCallPage() {
  const [step, setStep] = useState(0)
  const [f, setF] = useState<Form>(empty)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const lastView = useRef('0')

  useEffect(() => {
    const view = done ? 'done' : String(step)
    if (lastView.current === view) return
    lastView.current = view
    headingRef.current?.focus()
    const top = cardRef.current?.getBoundingClientRect().top ?? 0
    if (top < 80) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step, done])

  const toggle = (key: 'help' | 'leaks', v: string) =>
    setF((p) => ({ ...p, [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }))

  const validate = (): string => {
    if (step === 0 && f.help.length === 0) return 'Pick at least one so we know where to look.'
    if (step === 1 && !f.company.trim()) return 'What’s your business called?'
    if (step === 3) {
      if (!f.name.trim()) return 'Please add your name.'
      if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return 'Please add a valid email so we can send your audit.'
    }
    return ''
  }

  const next = () => {
    const e = validate()
    setError(e)
    if (!e) setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }
  const back = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  const submit = async () => {
    const e = validate()
    setError(e)
    if (e) return
    setSending(true)
    const message = [
      `Wants help with: ${f.help.join(', ')}`,
      f.site && `Website: ${f.site}`,
      f.leaks.length > 0 && `Possible leaks: ${f.leaks.join(', ')}`,
      f.phone && `Phone: ${f.phone}`,
      f.time && `Best time to talk: ${f.time}`,
      f.notes && `Notes: ${f.notes}`,
    ]
      .filter(Boolean)
      .join('\n')
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'booking',
          name: f.name.trim(),
          email: f.email.trim(),
          company: f.company.trim(),
          role: f.industry || undefined,
          message,
          website: honeypot,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Something went wrong')
      }
      setDone(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} You can also call ${SITE.phone} or email ${SITE.email}.`
          : 'Something went wrong.',
      )
    } finally {
      setSending(false)
    }
  }

  const progress = done ? 100 : ((step + 1) / STEPS.length) * 100
  const firstName = f.name.trim().split(' ')[0]

  return (
    <div className="overflow-hidden">
      <section className="px-4 pt-10 md:pt-16 pb-8 md:pb-12">
        <div className="container-custom max-w-4xl text-center">
          <p className="text-gold text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 pop-in">
            Free Lead Leak Audit · {`15 minutes`}
          </p>
          <LiquidText
            startDelay={0.2}
            style={{ fontSize: 'clamp(2.4rem, 8vw, 5.25rem)' }}
            lines={[
              { text: 'Find your', tone: 'chrome' },
              { text: 'leaks.', tone: 'gold' },
            ]}
            className="mb-5"
          />
          <p className="text-lg md:text-xl text-white/75 max-w-2xl mx-auto pop-in" style={{ animationDelay: '0.9s' }}>
            Four quick steps, about a minute. Then we show you exactly where customers slip away.
          </p>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 pb-20 md:pb-28">
        <div className="container-custom grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 max-w-6xl mx-auto items-start">
          {/* Flow */}
          <div ref={cardRef} className="card p-6 md:p-10 scroll-mt-24 relative overflow-hidden">
            {/* Liquid progress tube */}
            <div className="mb-8">
              <div className="flex justify-between text-xs text-white/55 mb-2">
                <span>{done ? 'All done' : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div
                className="h-4 rounded-full bg-white/10 border border-white/10 overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                aria-label="Booking progress"
              >
                <div
                  className="liquid-tube-fill h-full rounded-full"
                  style={{ width: `${progress}%`, backgroundImage: LIQUID_BG.gold, backgroundColor: '#D4AF37' }}
                />
              </div>
            </div>

            {done ? (
              <div key="done" className="step-in text-center py-4" role="status" aria-live="polite">
                <div className="relative mx-auto mb-8 h-36 w-36">
                  {BURST.map((b, i) => (
                    <span
                      key={i}
                      className="burst-piece"
                      style={
                        {
                          '--bx': `${b.x}px`,
                          '--by': `${b.y}px`,
                          '--br': `${b.r}deg`,
                          '--bd': `${b.delay}s`,
                        } as React.CSSProperties
                      }
                    >
                      {b.bolt ? <Bolt /> : <Nut />}
                    </span>
                  ))}
                  <svg viewBox="0 0 120 120" className="check-draw relative h-full w-full" aria-hidden="true">
                    <circle cx="60" cy="60" r="52" fill="rgba(212,175,55,0.12)" stroke="#D4AF37" strokeWidth="5" />
                    <path d="M36 62 L53 78 L86 44" fill="none" stroke="#F4D03F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h2 ref={headingRef} tabIndex={-1} className="outline-none focus-visible:outline-none">
                  <LiquidText
                    as="span"
                    startDelay={0.4}
                    lines={[
                      { text: firstName ? `You're in,` : `You're in!`, tone: 'chrome' },
                      ...(firstName ? [{ text: `${firstName}!`, tone: 'gold' as const }] : []),
                    ]}
                    style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}
                  />
                </h2>
                <p className="mt-4 text-lg text-white/80">Your audit request was sent. Here’s what happens next:</p>
                <ol className="mt-8 space-y-4 text-left max-w-md mx-auto">
                  {[
                    'Within one business day we email you to pick a time for your 15-minute call.',
                    'We review your website, booking path and follow-up before the call.',
                    'Within 2 business days of the call you get your teardown and a fixed price for the biggest fix.',
                  ].map((t, i) => (
                    <li key={i} className="pop-in flex gap-4 items-start" style={{ animationDelay: `${1.2 + i * 0.2}s` }}>
                      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gold text-midnight font-block">
                        {i + 1}
                      </span>
                      <span className="text-white/85 pt-1.5">{t}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
                  {SITE.calendarUrl && (
                    <a href={SITE.calendarUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary text-lg px-6 py-4">
                      Pick a time now
                    </a>
                  )}
                  <Link href="/work" className="btn btn-secondary px-6 py-4">
                    See our work while you wait
                  </Link>
                </div>
                <p className="mt-6 text-sm text-white/50">
                  Need us sooner? Call{' '}
                  <a href={SITE.phoneHref} className="text-gold hover:underline">
                    {SITE.phone}
                  </a>
                </p>
              </div>
            ) : (
              <form
                key={step}
                className="step-in"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (step < STEPS.length - 1) next()
                  else submit()
                }}
                noValidate
              >
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                {step === 0 && (
                  <fieldset>
                    <legend>
                      <h2 ref={headingRef} tabIndex={-1} className="font-block text-2xl md:text-4xl uppercase leading-tight mb-2 outline-none focus-visible:outline-none">
                        What do you want <span className="text-gold">help with?</span>
                      </h2>
                    </legend>
                    <p className="text-white/60 mb-6">Pick as many as you like.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {HELP.map((h) => (
                        <Chip key={h} big label={h} on={f.help.includes(h)} onClick={() => toggle('help', h)} />
                      ))}
                    </div>
                  </fieldset>
                )}

                {step === 1 && (
                  <div>
                    <h2 ref={headingRef} tabIndex={-1} className="font-block text-2xl md:text-4xl uppercase leading-tight mb-6 outline-none focus-visible:outline-none">
                      Tell us about your <span className="text-gold">business</span>
                    </h2>
                    <div className="space-y-5">
                      <Field
                        id="bc-company"
                        label="Business name"
                        value={f.company}
                        onChange={(e) => setF({ ...f, company: e.target.value })}
                        placeholder="Your business"
                        autoComplete="organization"
                        autoFocus
                        maxLength={200}
                      />
                      <Field
                        id="bc-site"
                        label="Website (if you have one)"
                        value={f.site}
                        onChange={(e) => setF({ ...f, site: e.target.value })}
                        placeholder="yourbusiness.com"
                        inputMode="url"
                        maxLength={200}
                      />
                      <fieldset>
                        <legend className="block text-sm font-semibold mb-3 text-white/85">What kind of business?</legend>
                        <div className="flex flex-wrap gap-2">
                          {INDUSTRIES.map((x) => (
                            <Chip key={x} label={x} on={f.industry === x} onClick={() => setF({ ...f, industry: f.industry === x ? '' : x })} />
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h2 ref={headingRef} tabIndex={-1} className="font-block text-2xl md:text-4xl uppercase leading-tight mb-2 outline-none focus-visible:outline-none">
                      Where are customers <span className="text-gold">slipping away?</span>
                    </h2>
                    <p className="text-white/60 mb-6">Your best guess is fine. Skip it if you’re not sure.</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {LEAKS.map((x) => (
                        <Chip key={x} label={x} on={f.leaks.includes(x)} onClick={() => toggle('leaks', x)} />
                      ))}
                    </div>
                    <label htmlFor="bc-notes" className="block text-sm font-semibold mb-2 text-white/85">
                      Anything else? (optional)
                    </label>
                    <textarea
                      id="bc-notes"
                      rows={3}
                      maxLength={1500}
                      value={f.notes}
                      onChange={(e) => setF({ ...f, notes: e.target.value })}
                      placeholder="e.g. we get lots of calls on weekends but nobody answers"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-white/30 transition focus:border-gold focus:bg-white/10 focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-gold/15 resize-none"
                    />
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h2 ref={headingRef} tabIndex={-1} className="font-block text-2xl md:text-4xl uppercase leading-tight mb-6 outline-none focus-visible:outline-none">
                      Where should we send <span className="text-gold">your audit?</span>
                    </h2>
                    <div className="space-y-5">
                      <Field
                        id="bc-name"
                        label="Your name"
                        value={f.name}
                        onChange={(e) => setF({ ...f, name: e.target.value })}
                        autoComplete="name"
                        autoFocus
                        maxLength={200}
                      />
                      <Field
                        id="bc-email"
                        label="Email"
                        type="email"
                        value={f.email}
                        onChange={(e) => setF({ ...f, email: e.target.value })}
                        autoComplete="email"
                        maxLength={320}
                      />
                      <Field
                        id="bc-phone"
                        label="Phone (optional)"
                        type="tel"
                        value={f.phone}
                        onChange={(e) => setF({ ...f, phone: e.target.value })}
                        autoComplete="tel"
                        maxLength={40}
                      />
                      <fieldset>
                        <legend className="block text-sm font-semibold mb-3 text-white/85">Best time for a quick call?</legend>
                        <div className="flex flex-wrap gap-2">
                          {TIMES.map((x) => (
                            <Chip key={x} label={x} on={f.time === x} onClick={() => setF({ ...f, time: f.time === x ? '' : x })} />
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  </div>
                )}

                {error && (
                  <p role="alert" className="mt-6 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <div className="mt-8 flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button type="button" onClick={back} className="btn btn-ghost gap-2 px-4">
                      <ArrowLeft size={18} aria-hidden="true" /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn btn-primary gap-2 text-lg px-7 py-4 rounded-full font-semibold disabled:opacity-60"
                  >
                    {step < STEPS.length - 1 ? (
                      <>
                        {step === 2 && f.leaks.length === 0 && !f.notes ? 'Skip' : 'Next'}
                        <ArrowRight size={20} aria-hidden="true" />
                      </>
                    ) : sending ? (
                      'Sending…'
                    ) : (
                      <>
                        Get my free audit <ArrowRight size={20} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
                {step === STEPS.length - 1 && (
                  <p className="mt-4 text-xs text-white/45 text-right">We’ll only use this to set up your audit. No spam.</p>
                )}
              </form>
            )}
          </div>

          {/* What to expect */}
          <aside className="lg:sticky lg:top-28">
            <div className="flex items-center gap-4 mb-6 text-white/70 text-sm">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gold" aria-hidden="true" /> 15 min
              </span>
              <span className="flex items-center gap-1.5">
                <Video className="w-4 h-4 text-gold" aria-hidden="true" /> Phone or video
              </span>
              <span className="text-gold font-semibold">Free</span>
            </div>
            <h2 className="font-block text-2xl uppercase mb-6">
              What you <span className="text-gold">get</span>
            </h2>
            <ul className="space-y-5">
              {expect.map((x, i) => (
                <li key={x.title} className="pop-in flex gap-4" style={{ animationDelay: `${0.6 + i * 0.15}s` }}>
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gold/10">
                    <x.icon className="h-6 w-6 text-gold" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{x.title}</h3>
                    <p className="text-white/60 text-sm">{x.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </div>
  )
}
