'use client'

import { useState } from 'react'
import { capitalStatuses, dateLabel, type CapitalProgress } from '@/lib/capital-progress'

type TrackedTask = {
  id: string
  title: string
  owner: string
  action: string
  evidence: string
  links: { label: string; url: string }[]
  requiresNote?: true
  targetDate?: string
}

type TrackedPhase = {
  id: string
  title: string
  timing: string
  summary: string
  tasks: TrackedTask[]
}

const field = 'rounded-lg border border-white/15 bg-cosmic px-3 py-2 text-sm text-white'

function TaskEditor({
  task, saved, enabled, today, onSave,
}: {
  task: TrackedTask
  saved: CapitalProgress
  enabled: boolean
  today: string
  onSave: (progress: CapitalProgress) => void
}) {
  const [status, setStatus] = useState(saved.status)
  const [date, setDate] = useState(saved.due_date ?? '')
  const [note, setNote] = useState(saved.note)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const changed = status !== saved.status || date !== (saved.due_date ?? '') || note !== saved.note
  const overdue = saved.due_date && saved.due_date < today && saved.status !== 'Done'

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError(false)
    try {
      const response = await fetch('/api/admin/capital-readiness', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...saved, status, due_date: date || null, note }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error || 'Could not save. Check your admin session and try again.')
      if (!data) throw new Error('The save response could not be read. Reload before continuing.')
      const updated = data as CapitalProgress
      onSave(updated)
      setNote(updated.note)
      setMessage('Saved')
    } catch (reason) {
      setError(true)
      setMessage(reason instanceof Error ? reason.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <details id={task.id} className="card scroll-mt-4">
      <summary className="cursor-pointer px-4 py-3">
        <span className="font-medium">{task.title}</span>
        <span className="mt-1 block text-xs text-white/65">
          {task.owner} · {saved.status}
          {saved.due_date && <span className={overdue ? 'text-amber-300' : ''}> · {overdue ? 'Overdue ' : 'Target '}{dateLabel(saved.due_date)}</span>}
        </span>
      </summary>
      <div className="space-y-3 border-t border-white/10 px-4 pb-4 pt-3 text-sm">
        <p className="text-white/85">{task.action}</p>
        <p className="text-white/65">{task.evidence}</p>
        {task.links.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {task.links.map((link) => <li key={link.url}><a className="text-gold underline underline-offset-4" href={link.url}>{link.label}</a></li>)}
          </ul>
        )}
        <form onSubmit={submit} className="space-y-3">
          <fieldset disabled={!enabled || busy} className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1">Status
              <select className={field} value={status} onChange={(e) => setStatus(e.target.value as CapitalProgress['status'])}>
                {capitalStatuses.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="grid min-w-0 gap-1">Target date
              <input type="date" min="1900-01-01" max="9999-12-31" className={field} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="grid gap-1 sm:col-span-2">Evidence reference or progress note
              <textarea className={field} rows={2} value={note} maxLength={1200} required={task.requiresNote && status === 'Done'} onChange={(e) => setNote(e.target.value)} />
            </label>
          </fieldset>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={!enabled || busy || !changed}
              className="rounded-lg border border-gold/50 px-3 py-2 font-medium text-gold hover:bg-gold/10 disabled:opacity-50">
              {busy ? 'Saving…' : 'Save progress'}
            </button>
            {message && <p role={error ? 'alert' : 'status'} className={error ? 'text-red-300' : 'text-emerald-300'}>{message}</p>}
          </div>
        </form>
      </div>
    </details>
  )
}

export function CapitalTracker({
  phases, initial, today, enabled,
}: {
  phases: TrackedPhase[]
  initial: CapitalProgress[]
  today: string
  enabled: boolean
}) {
  const [progress, setProgress] = useState(() => Object.fromEntries(initial.map((item) => [item.task_id, item])))
  const [filter, setFilter] = useState<'all' | 'open' | 'overdue'>('all')

  function getProgress(task: TrackedTask): CapitalProgress {
    return progress[task.id] ?? {
      task_id: task.id, status: 'To do', note: '', revision: 0,
      due_date: task.targetDate ?? null,
    }
  }

  const tasks = phases.flatMap((phase) => phase.tasks.map(getProgress))
  const completed = tasks.filter((task) => task.status === 'Done').length
  const open = tasks.length - completed
  const overdue = tasks.filter((task) => task.status !== 'Done' && task.due_date && task.due_date < today).length
  const inFilter = (task: TrackedTask) => {
    const record = getProgress(task)
    if (filter === 'all') return true
    if (record.status === 'Done') return false
    return filter === 'open' || Boolean(record.due_date && record.due_date < today)
  }

  return (
    <section id="roadmap" className="space-y-5 scroll-mt-4" aria-labelledby="roadmap-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="roadmap-title" className="text-2xl font-bold">90-day roadmap</h2>
          <p className="mt-1 text-sm text-white/70">Log brief notes and file references. Keep tax IDs, bank records and patient data in their approved systems.</p>
        </div>
        <label className="grid gap-1 text-sm">Show tasks
          <select className={field} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">All tasks</option>
            <option value="open">Open tasks</option>
            <option value="overdue">Overdue targets</option>
          </select>
        </label>
      </div>
      {enabled ? (
        <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-live="polite">
          {[['Complete', completed + ' / ' + tasks.length], ['Open', open], ['Overdue targets', overdue]].map(([label, count]) =>
            <div key={label} className="card p-3 sm:p-4">
              <div className="text-2xl font-semibold tabular-nums text-gold">{count}</div>
              <div className="text-xs text-white/70 sm:text-sm">{label}</div>
            </div>
          )}
        </div>
      ) : <p role="alert" className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">Saved progress is unavailable. The roadmap remains readable. Reload to retry.</p>}
      {phases.map((phase) => {
        const visible = phase.tasks.filter(inFilter)
        if (!visible.length) return null
        return (
          <div className="space-y-2" key={phase.id}>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h3 className="text-lg font-semibold">{phase.title}</h3>
              <span className="text-xs uppercase tracking-wider text-gold">{phase.timing}</span>
            </div>
            <p className="text-sm text-white/70">{phase.summary}</p>
            {visible.map((task) => (
              <TaskEditor key={task.id} task={task} saved={getProgress(task)} today={today} enabled={enabled}
                onSave={(record) => setProgress((current) => ({ ...current, [record.task_id]: record }))} />
            ))}
          </div>
        )
      })}
      {!phases.some((phase) => phase.tasks.some(inFilter)) && <p className="text-sm text-white/70">No tasks match this filter.</p>}
    </section>
  )
}
