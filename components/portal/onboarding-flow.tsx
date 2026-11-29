'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { LiquidText } from '@/components/liquid-text'
import { Chip, ProgressTube, SuccessBurst, fieldClass } from '@/components/flow'
import { cn } from '@/lib/utils'

const GOALS = [
  'More calls & bookings',
  'Fewer no-shows',
  'Faster replies to new leads',
  'Look more professional online',
  'Show up better on Google',
  'Save my staff time',
  'Train my team on AI',
]
const ACCESS = ['Website / hosting', 'Domain', 'Google Business Profile', 'Social media', 'Booking or scheduling software', 'Phone system']
const CONTACT = ['Email', 'Text', 'Phone call'] as const
const STEPS = ['Your goals', 'Your customers', 'Your brand', 'Working together']

export function OnboardingFlow({ firstName, alreadyDone }: { firstName: string; alreadyDone: boolean }) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [f, setF] = useState({
    goals: [] as string[],
    success: '',
    customers: '',
    brandLinks: '',
    colors: '',
    approver: '',
    contactBy: '' as '' | (typeof CONTACT)[number],
    access: [] as string[],
    anythingElse: '',
  })
  const headingRef = useRef<HTMLHeadingElement>(null)
  const last = useRef('0')

  useEffect(() => {
    const v = done ? 'done' : String(step)
    if (last.current === v) return
    last.current = v
    headingRef.current?.focus()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, done])

  const toggle = (k: 'goals' | 'access', v: string) =>
    setF((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }))

  function next() {
    if (step === 0 && f.goals.length === 0) return setError('Pick at least one goal.')
    setError('')
    setStep((s) => s + 1)
  }

  async function submit() {
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/portal/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, contactBy: f.contactBy || undefined }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not save. Please try again.')
      setDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.')
    } finally {
      setSending(false)
    }
  }

  const pct = done ? 100 : ((step + 1) / STEPS.length) * 100
  const h2 = 'font-block text-2xl md:text-4xl uppercase leading-tight mb-2 outline-none focus-visible:outline-none'

  return (
    <div className="max-w-2xl mx-auto">
      {!done && (
        <div className="text-center mb-8">
          <LiquidText
            lines={[
              { text: "Let's get", tone: 'chrome' },
              { text: 'started.', tone: 'gold' },
            ]}
            style={{ fontSize: 'clamp(2.2rem, 7vw, 4.25rem)' }}
          />
          {alreadyDone && (
            <p className="mt-3 text-sm text-white/60">You’ve already done this. Sending it again updates your answers.</p>
          )}
        </div>
      )}

      <div className="card p-6 md:p-10">
        <ProgressTube pct={pct} label={done ? 'All done' : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`} />

        {done ? (
          <div className="step-in text-center" role="status" aria-live="polite">
            <SuccessBurst />
            <h2 ref={headingRef} tabIndex={-1} className="outline-none focus-visible:outline-none">
              <LiquidText
                as="span"
                startDelay={0.4}
                lines={[
                  { text: "You're all set,", tone: 'chrome' },
                  { text: `${firstName}!`, tone: 'gold' },
                ]}
                style={{ fontSize: 'clamp(1.8rem, 5.5vw, 3.25rem)' }}
              />
            </h2>
            <p className="mt-4 text-lg text-white/80">
              We have what we need to plan your build. Next we’ll set up your kickoff call and safe access to your accounts.
            </p>
            <Link href="/portal" className="btn btn-primary mt-8 text-lg px-7 py-4 rounded-full">
              Back to my portal
            </Link>
          </div>
        ) : (
          <form
            key={step}
            className="step-in"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              if (step < STEPS.length - 1) next()
              else submit()
            }}
          >
            {step === 0 && (
              <fieldset>
                <legend>
                  <h2 ref={headingRef} tabIndex={-1} className={h2}>
                    What should this project <span className="text-gold">do for you?</span>
                  </h2>
                </legend>
                <p className="text-white/60 mb-6">Pick everything that matters.</p>
                <div className="grid sm:grid-cols-2 gap-3 mb-6">
                  {GOALS.map((g) => (
                    <Chip key={g} big label={g} on={f.goals.includes(g)} onClick={() => toggle('goals', g)} />
                  ))}
                </div>
                <label htmlFor="ob-success" className="block text-sm font-semibold mb-2 text-white/85">
                  In 3 months, what would make this a big win? (optional)
                </label>
                <textarea id="ob-success" rows={3} maxLength={1500} value={f.success} onChange={(e) => setF({ ...f, success: e.target.value })} className={cn(fieldClass, 'text-base resize-none')} placeholder="e.g. 20 more booked appointments a month" />
              </fieldset>
            )}

            {step === 1 && (
              <div>
                <h2 ref={headingRef} tabIndex={-1} className={h2}>
                  Who are your <span className="text-gold">best customers?</span>
                </h2>
                <p className="text-white/60 mb-6">Who they are, what they need, and how they usually find you.</p>
                <textarea id="ob-customers" aria-label="Your best customers" rows={6} maxLength={1500} value={f.customers} onChange={(e) => setF({ ...f, customers: e.target.value })} className={cn(fieldClass, 'text-base resize-none')} placeholder="e.g. Families in Hamilton County looking for in-home care for a parent. Most find us on Google or by referral from hospitals." autoFocus />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 ref={headingRef} tabIndex={-1} className={h2}>
                  Your <span className="text-gold">brand</span>
                </h2>
                <div>
                  <label htmlFor="ob-links" className="block text-sm font-semibold mb-2 text-white/85">
                    Links to your logo and photos
                  </label>
                  <textarea id="ob-links" rows={3} maxLength={1500} value={f.brandLinks} onChange={(e) => setF({ ...f, brandLinks: e.target.value })} className={cn(fieldClass, 'text-base resize-none')} placeholder="Google Drive, Dropbox, your current website… or 'I'll email them'" />
                </div>
                <div>
                  <label htmlFor="ob-colors" className="block text-sm font-semibold mb-2 text-white/85">
                    Brand colors or sites you like (optional)
                  </label>
                  <input id="ob-colors" maxLength={500} value={f.colors} onChange={(e) => setF({ ...f, colors: e.target.value })} className={fieldClass} placeholder="e.g. navy and gold; I like how example.com looks" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h2 ref={headingRef} tabIndex={-1} className={h2}>
                  Working <span className="text-gold">together</span>
                </h2>
                <div>
                  <label htmlFor="ob-approver" className="block text-sm font-semibold mb-2 text-white/85">
                    Who gives final approval on designs and launch?
                  </label>
                  <input id="ob-approver" maxLength={500} value={f.approver} onChange={(e) => setF({ ...f, approver: e.target.value })} className={fieldClass} placeholder="Name and role" />
                </div>
                <fieldset>
                  <legend className="block text-sm font-semibold mb-3 text-white/85">Best way to reach you?</legend>
                  <div className="flex flex-wrap gap-2">
                    {CONTACT.map((c) => (
                      <Chip key={c} label={c} on={f.contactBy === c} onClick={() => setF({ ...f, contactBy: f.contactBy === c ? '' : c })} />
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="block text-sm font-semibold mb-1 text-white/85">Which accounts will we need access to?</legend>
                  <p className="text-sm text-white/55 mb-3 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" aria-hidden="true" />
                    Just tick what you have. Never type passwords here; we’ll help you add us as a user or share access securely.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ACCESS.map((a) => (
                      <Chip key={a} label={a} on={f.access.includes(a)} onClick={() => toggle('access', a)} />
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="ob-else" className="block text-sm font-semibold mb-2 text-white/85">
                    Anything else we should know? (optional)
                  </label>
                  <textarea id="ob-else" rows={3} maxLength={2000} value={f.anythingElse} onChange={(e) => setF({ ...f, anythingElse: e.target.value })} className={cn(fieldClass, 'text-base resize-none')} />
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
                <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost gap-2 px-4">
                  <ArrowLeft size={18} aria-hidden="true" /> Back
                </button>
              ) : (
                <Link href="/portal" className="btn btn-ghost px-4">Later</Link>
              )}
              <button type="submit" disabled={sending} className="btn btn-primary gap-2 text-lg px-7 py-4 rounded-full font-semibold disabled:opacity-60">
                {step < STEPS.length - 1 ? 'Next' : sending ? 'Saving…' : 'Finish'}
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
