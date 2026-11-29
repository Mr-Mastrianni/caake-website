'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import type { Step } from '@/lib/clients'
import { cn } from '@/lib/utils'

export function TodoList({ steps }: { steps: Step[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [justDone, setJustDone] = useState<string[]>([])
  const [err, setErr] = useState('')

  async function done(id: string) {
    setBusy(id)
    setErr('')
    const res = await fetch(`/api/portal/steps/${id}`, { method: 'POST' })
    setBusy(null)
    if (!res.ok) return setErr('Could not save that. Please try again.')
    setJustDone((d) => [...d, id])
    setTimeout(() => router.refresh(), 900)
  }

  return (
    <div>
      <ul className="space-y-3">
        {steps.map((s) => {
          const overdue = s.due_at && new Date(s.due_at) < new Date()
          const isDone = justDone.includes(s.id)
          const linkTo = s.key === 'onboarding_form' ? '/portal/onboarding' : s.key?.startsWith('lesson_') ? `/portal/learn/${s.key === 'lesson_using' ? 'using' : 'growth'}` : null
          return (
            <li
              key={s.id}
              className={cn(
                'rounded-xl border p-4 transition-all duration-500',
                isDone ? 'border-emerald-400/50 bg-emerald-500/10 scale-[0.98] opacity-60' : overdue ? 'border-amber-400/50 bg-amber-400/5' : 'border-white/10 bg-white/[0.03]',
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className={cn('font-semibold', isDone && 'line-through')}>{s.title}</div>
                  {s.detail && <p className="text-sm text-white/60 mt-1">{s.detail}</p>}
                  {s.due_at && (
                    <p className={cn('text-xs mt-1', overdue ? 'text-amber-300' : 'text-white/45')}>
                      {overdue ? 'Overdue · was due ' : 'Due '}
                      {new Date(s.due_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
                {linkTo ? (
                  <Link href={linkTo} className="btn btn-primary text-sm px-3 py-2">
                    Start
                  </Link>
                ) : (
                  <button
                    onClick={() => done(s.id)}
                    disabled={!!busy || isDone}
                    className="btn btn-secondary text-sm px-3 py-2 gap-1 disabled:opacity-60"
                  >
                    <Check size={16} aria-hidden="true" /> {isDone ? 'Done!' : busy === s.id ? 'Saving…' : 'Mark done'}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}
    </div>
  )
}
