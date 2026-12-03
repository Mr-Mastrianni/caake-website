'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Client } from '@/lib/db'
import type { Activity, Step } from '@/lib/clients'
import { STAGES, SERVICES_LIST, stageIndex, stageLabel } from '@/lib/stages'
import { fmt } from '@/lib/format'
import { cn } from '@/lib/utils'

type Learning = {
  id: string
  title: string
  cardsKnown: number
  cardsTotal: number
  quizBest: number | null
  quizTotal: number
  attempts: number
}

const input = 'px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-gold focus:outline-none'

export function ClientDetail({
  client,
  steps,
  activity,
  learning,
}: {
  client: Client
  steps: Step[]
  activity: Activity[]
  learning: Learning[]
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null)
  const current = stageIndex(client.stage)

  async function call(key: string, url: string, method: string, body?: unknown, okText?: string) {
    setBusy(key)
    setFlash(null)
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setFlash({ ok: true, text: data.message || okText || 'Saved' })
      router.refresh()
      return true
    } catch (e) {
      setFlash({ ok: false, text: e instanceof Error ? e.message : 'Failed' })
      return false
    } finally {
      setBusy(null)
    }
  }

  const theirs = steps.filter((s) => s.owner === 'client')
  const ours = steps.filter((s) => s.owner === 'us')
  const onboarding = client.onboarding as Record<string, unknown> | null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">{client.name}</h1>
          <p className="text-white/60 text-sm">
            {[client.company, client.email, client.service].filter(Boolean).join(' · ') || 'No details yet'}
          </p>
          <p className="text-xs text-white/40 mt-1">
            Portal: {client.portal_invited_at ? `invited ${fmt(client.portal_invited_at)}` : 'not invited'} · Onboarding:{' '}
            {client.onboarded_at ? `done ${fmt(client.onboarded_at)}` : 'not done'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => call('invite', `/api/admin/clients/${client.id}/invite`, 'POST')}
            disabled={!!busy || !client.email}
            className="btn btn-primary text-sm disabled:opacity-50"
            title={client.email ? '' : 'Add an email first'}
          >
            {busy === 'invite' ? 'Inviting…' : client.portal_invited_at ? 'Re-send portal invite' : 'Invite to portal'}
          </button>
          <button
            onClick={() => call('remind', `/api/admin/clients/${client.id}/reminder`, 'POST', undefined, 'Reminder drafted. Review it in Approvals.')}
            disabled={!!busy}
            className="btn btn-secondary text-sm disabled:opacity-50"
          >
            {busy === 'remind' ? 'Drafting…' : 'Draft reminder'}
          </button>
          <a href={`/api/admin/clients/${client.id}/preview`} className="btn btn-ghost text-sm border border-white/15">
            View their portal
          </a>
        </div>
      </div>

      {flash && (
        <p role="status" className={cn('text-sm rounded-lg px-3 py-2', flash.ok ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300')}>
          {flash.text}
        </p>
      )}

      {/* Stage stepper */}
      <section className="card p-4">
        <h2 className="text-xs uppercase tracking-wider text-white/50 mb-3">Stage (click to move)</h2>
        <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {STAGES.map((s, i) => (
            <li key={s.id}>
              <button
                onClick={() => i !== current && call('stage', `/api/admin/clients/${client.id}`, 'PATCH', { stage: s.id }, `Moved to ${s.label}. New steps added.`)}
                disabled={!!busy}
                aria-current={i === current ? 'step' : undefined}
                className={cn(
                  'w-full text-left rounded-lg border px-2.5 py-2 text-xs transition-colors',
                  i === current
                    ? 'border-gold bg-gold/20 text-white font-semibold'
                    : i < current
                      ? 'border-gold/30 bg-gold/5 text-white/70'
                      : 'border-white/10 text-white/50 hover:border-white/30',
                )}
              >
                <span className="block text-[10px] opacity-70">{i < current ? '✓ ' : ''}{i + 1}</span>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
        <p className="text-xs text-white/45 mt-3">{STAGES[current].blurb} Moving forward adds that stage’s standard steps.</p>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <StepList title="Waiting on them" steps={theirs} busy={!!busy} call={call} />
        <StepList title="Waiting on us" steps={ours} busy={!!busy} call={call} />
      </div>

      {/* Add step */}
      <AddStep clientId={client.id} stage={client.stage} busy={!!busy} call={call} />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Activity */}
        <section className="card p-4">
          <h2 className="font-semibold mb-3">What we did (activity log)</h2>
          <AddNote clientId={client.id} busy={!!busy} call={call} />
          <ul className="mt-4 space-y-3 max-h-[28rem] overflow-y-auto pr-1">
            {activity.map((a) => (
              <li key={a.id} className="text-sm border-l-2 border-gold/30 pl-3">
                <div className="text-white/85 whitespace-pre-wrap">{a.body}</div>
                <div className="text-[11px] text-white/40">
                  {fmt(a.created_at)} · {a.kind}
                  {!a.visible && ' · private'}
                  {a.author ? ` · ${a.author.replace(/^(admin|client):/, '')}` : ''}
                </div>
              </li>
            ))}
            {activity.length === 0 && <li className="text-white/40 text-sm">Nothing logged yet.</li>}
          </ul>
        </section>

        <div className="space-y-6">
          {/* Details */}
          <Details client={client} busy={!!busy} call={call} />

          {/* Learning */}
          <section className="card p-4">
            <h2 className="font-semibold mb-3">Learning progress</h2>
            <ul className="space-y-2 text-sm">
              {learning.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-white/80">{l.title}</span>
                  <span className="text-white/50 text-xs text-right">
                    Cards {l.cardsKnown}/{l.cardsTotal} · Quiz {l.quizBest == null ? '—' : `${l.quizBest}/${l.quizTotal}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Onboarding answers */}
          {onboarding && (
            <section className="card p-4">
              <h2 className="font-semibold mb-3">Onboarding answers</h2>
              <dl className="space-y-2 text-sm">
                {Object.entries(onboarding).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white/45 text-xs">{k}</dt>
                    <dd className="text-white/85 whitespace-pre-wrap">{Array.isArray(v) ? v.join(', ') : String(v ?? '')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

type Call = (key: string, url: string, method: string, body?: unknown, okText?: string) => Promise<boolean>

function StepList({ title, steps, busy, call }: { title: string; steps: Step[]; busy: boolean; call: Call }) {
  const open = steps.filter((s) => s.status === 'todo')
  const done = steps.filter((s) => s.status === 'done')
  return (
    <section className="card p-4">
      <h2 className="font-semibold mb-3">
        {title} <span className="text-white/40 text-sm font-normal">({open.length} open)</span>
      </h2>
      <ul className="space-y-2">
        {[...open, ...done].map((s) => {
          const overdue = s.status === 'todo' && s.due_at && new Date(s.due_at) < new Date()
          return (
            <li key={s.id} className="flex items-start gap-3 group">
              <input
                type="checkbox"
                checked={s.status === 'done'}
                disabled={busy}
                onChange={() => call('step', `/api/admin/steps/${s.id}`, 'PATCH', { status: s.status === 'done' ? 'todo' : 'done' })}
                className="mt-1 h-4 w-4 accent-[#D4AF37]"
                aria-label={`Mark "${s.title}" ${s.status === 'done' ? 'not done' : 'done'}`}
              />
              <div className="flex-1 min-w-0">
                <div className={cn('text-sm', s.status === 'done' && 'line-through text-white/40')}>{s.title}</div>
                <div className="text-[11px] text-white/40">
                  {stageLabel(s.stage)}
                  {s.due_at && (
                    <span className={cn(overdue && 'text-amber-300')}> · due {new Date(s.due_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  )}
                  {s.done_at && ` · done ${fmt(s.done_at)}`}
                </div>
              </div>
              <button
                onClick={() => confirm(`Delete "${s.title}"?`) && call('del', `/api/admin/steps/${s.id}`, 'DELETE')}
                className="text-white/30 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label={`Delete ${s.title}`}
              >
                ✕
              </button>
            </li>
          )
        })}
        {steps.length === 0 && <li className="text-white/40 text-sm">No steps.</li>}
      </ul>
    </section>
  )
}

function AddStep({ clientId, stage, busy, call }: { clientId: string; stage: string; busy: boolean; call: Call }) {
  const [title, setTitle] = useState('')
  const [owner, setOwner] = useState<'client' | 'us'>('client')
  const [due, setDue] = useState('')
  return (
    <form
      className="card p-4 grid sm:grid-cols-[1fr_auto_auto_auto] gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!title.trim()) return
        if (await call('add', `/api/admin/clients/${clientId}/steps`, 'POST', { title, owner, due, stage }, 'Step added')) {
          setTitle('')
          setDue('')
        }
      }}
    >
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a step (e.g. Send 5 photos of the office)" aria-label="New step" className={input} />
      <select value={owner} onChange={(e) => setOwner(e.target.value as 'client' | 'us')} aria-label="Who owns it" className={input}>
        <option value="client" className="bg-midnight">Them</option>
        <option value="us" className="bg-midnight">Us</option>
      </select>
      <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" className={input} />
      <button disabled={busy} className="btn btn-primary text-sm disabled:opacity-50">Add step</button>
    </form>
  )
}

function AddNote({ clientId, busy, call }: { clientId: string; busy: boolean; call: Call }) {
  const [body, setBody] = useState('')
  const [visible, setVisible] = useState(true)
  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!body.trim()) return
        if (await call('note', `/api/admin/clients/${clientId}/activity`, 'POST', { body, visible }, 'Logged')) setBody('')
      }}
    >
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={2}
        placeholder="What did we do? e.g. Set up missed-call text-back, tested on 3 phones"
        aria-label="Activity note"
        className={cn(input, 'w-full resize-y')}
      />
      <div className="flex items-center justify-between">
        <label className="text-xs text-white/60 flex items-center gap-2">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-[#D4AF37]" />
          Client can see this
        </label>
        <button disabled={busy} className="btn btn-secondary text-xs px-3 py-1.5 disabled:opacity-50">Log it</button>
      </div>
    </form>
  )
}

function Details({ client, busy, call }: { client: Client; busy: boolean; call: Call }) {
  const [f, setF] = useState({
    email: client.email ?? '',
    company: client.company ?? '',
    service: client.service ?? '',
    goal: client.goal ?? '',
    notes: client.notes ?? '',
  })
  return (
    <form
      className="card p-4 space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        const body: Record<string, string> = {}
        for (const [k, v] of Object.entries(f)) if (v.trim()) body[k] = v.trim()
        call('details', `/api/admin/clients/${client.id}`, 'PATCH', body, 'Details saved')
      }}
    >
      <h2 className="font-semibold mb-1">Details</h2>
      <input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="Email (portal login)" aria-label="Email" className={cn(input, 'w-full')} />
      <input value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} placeholder="Business" aria-label="Business" className={cn(input, 'w-full')} />
      <select value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })} aria-label="Service" className={cn(input, 'w-full')}>
        <option value="" className="bg-midnight">Service</option>
        {SERVICES_LIST.map((s) => (
          <option key={s} value={s} className="bg-midnight">{s}</option>
        ))}
      </select>
      <input value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })} placeholder="Goal they see in their portal (e.g. 20 more booked visits a month)" aria-label="Goal" className={cn(input, 'w-full')} />
      <textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} rows={2} placeholder="Private notes" aria-label="Private notes" className={cn(input, 'w-full')} />
      <button disabled={busy} className="btn btn-secondary text-xs px-3 py-1.5 disabled:opacity-50">Save details</button>
    </form>
  )
}
