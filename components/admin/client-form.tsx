'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { STAGES, SERVICES_LIST } from '@/lib/stages'

export function ClientForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setBusy(true)
    setErr('')
    const res = await fetch('/api/admin/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: f.get('name'),
        email: f.get('email'),
        company: f.get('company'),
        notes: f.get('notes'),
        stage: f.get('stage'),
        service: f.get('service') || undefined,
      }),
    })
    setBusy(false)
    if (!res.ok) return setErr('Could not add client')
    const c = await res.json().catch(() => null)
    form.reset()
    if (c?.id) router.push(`/admin/clients/${c.id}`)
    else router.refresh()
  }

  const input = 'px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-gold focus:outline-none'
  return (
    <form onSubmit={submit} className="card p-5 grid sm:grid-cols-2 gap-3">
      <input name="name" required placeholder="Contact name" aria-label="Contact name" className={input} />
      <input name="email" type="email" placeholder="Email (used for portal login)" aria-label="Email" className={input} />
      <input name="company" placeholder="Business name" aria-label="Business name" className={input} />
      <select name="service" aria-label="Service" className={input} defaultValue="">
        <option value="" className="bg-midnight">Service (optional)</option>
        {SERVICES_LIST.map((s) => (
          <option key={s} value={s} className="bg-midnight">{s}</option>
        ))}
      </select>
      <select name="stage" aria-label="Starting stage" className={input} defaultValue="onboarding">
        {STAGES.map((s) => (
          <option key={s.id} value={s.id} className="bg-midnight">Start at: {s.label}</option>
        ))}
      </select>
      <input name="notes" placeholder="Notes (private)" aria-label="Notes" className={input} />
      {err && <p role="alert" className="sm:col-span-2 text-sm text-red-400">{err}</p>}
      <button disabled={busy} className="btn btn-primary sm:col-span-2 justify-center disabled:opacity-60">
        {busy ? 'Adding...' : 'Add client'}
      </button>
    </form>
  )
}
