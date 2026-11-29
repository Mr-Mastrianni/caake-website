import Link from 'next/link'
import { requireAdminPage } from '@/lib/admin-auth'
import { listClientSummaries } from '@/lib/clients'
import { STAGES } from '@/lib/stages'
import { ClientForm } from '@/components/admin/client-form'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function ClientsPage() {
  await requireAdminPage()
  const clients = await listClientSummaries()
  const waiting = clients.filter((c) => c.overdue_client_steps > 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Clients</h1>
        <p className="text-sm text-white/60 mt-1">
          Every client sits in one of 8 stages. Open a client to move stages, check off steps, log what you did,
          invite them to their portal or draft a reminder.
        </p>
      </div>

      {waiting.length > 0 && (
        <div className="card p-4 border-amber-400/40 bg-amber-400/5">
          <p className="text-sm">
            <span className="font-semibold text-amber-300">{waiting.length} client{waiting.length > 1 ? 's are' : ' is'} overdue on something:</span>{' '}
            {waiting.map((c, i) => (
              <span key={c.id}>
                <Link href={`/admin/clients/${c.id}`} className="underline hover:text-gold">
                  {c.name}
                </Link>
                {i < waiting.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>
      )}

      <div className="overflow-x-auto pb-2 -mx-4 px-4">
        <div className="grid grid-flow-col auto-cols-[16rem] gap-3">
          {STAGES.map((s, i) => {
            const inStage = clients.filter((c) => c.stage === s.id)
            return (
              <section key={s.id} className="rounded-xl bg-white/[0.03] border border-white/10 p-3 min-h-[12rem]">
                <h2 className="text-xs uppercase tracking-wider text-white/50 mb-3 flex justify-between">
                  <span>
                    {i + 1}. {s.label}
                  </span>
                  <span className="text-gold">{inStage.length}</span>
                </h2>
                <div className="space-y-2">
                  {inStage.map((c) => (
                    <Link
                      key={c.id}
                      href={`/admin/clients/${c.id}`}
                      className={cn(
                        'block rounded-lg border p-3 bg-cosmic hover:border-gold/50 transition-colors',
                        c.overdue_client_steps > 0 ? 'border-amber-400/50' : 'border-white/10',
                      )}
                    >
                      <div className="font-semibold text-sm">{c.name}</div>
                      {c.company && <div className="text-xs text-white/50">{c.company}</div>}
                      {c.next_step && <div className="text-xs text-white/70 mt-2">Next: {c.next_step}</div>}
                      <div className="flex flex-wrap gap-1 mt-2 text-[10px]">
                        {c.open_client_steps > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-white/10">Them: {c.open_client_steps}</span>
                        )}
                        {c.open_our_steps > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-gold/15 text-gold">Us: {c.open_our_steps}</span>
                        )}
                        {c.overdue_client_steps > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                            {c.overdue_client_steps} overdue
                          </span>
                        )}
                        {c.portal_invited_at && <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">Portal</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>

      <div>
        <h2 className="font-semibold mb-2">Add a client</h2>
        <ClientForm />
      </div>
    </div>
  )
}
