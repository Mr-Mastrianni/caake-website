import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { requirePortalPage } from '@/lib/portal-auth'
import { listActivity, listProgress, listSteps } from '@/lib/clients'
import { MODULES } from '@/lib/learning'
import { fmt } from '@/lib/format'
import { LiquidText } from '@/components/liquid-text'
import { NotLinked } from '@/components/portal/not-linked'
import { StageTracker } from '@/components/portal/stage-tracker'
import { TodoList } from '@/components/portal/todo-list'

export const dynamic = 'force-dynamic'

export default async function PortalHome() {
  const user = await requirePortalPage()
  if (!user) return <NotLinked />
  const c = user.client
  const [steps, activity, progress] = await Promise.all([listSteps(c.id), listActivity(c.id, true), listProgress(c.id)])

  const mine = steps.filter((s) => s.owner === 'client' && s.status === 'todo')
  const ours = steps.filter((s) => s.owner === 'us' && s.status === 'todo')
  const needsOnboarding = mine.some((s) => s.key === 'onboarding_form')
  const first = c.name.split(' ')[0]

  return (
    <div className="space-y-10">
      <section>
        <LiquidText
          lines={[
            { text: 'Welcome back,', tone: 'chrome' },
            { text: `${first}!`, tone: 'gold' },
          ]}
          style={{ fontSize: 'clamp(2.2rem, 7vw, 4.5rem)' }}
        />
        {c.goal && (
          <p className="mt-4 text-lg text-white/80 pop-in" style={{ animationDelay: '0.8s' }}>
            <span className="text-gold font-semibold">Our goal together:</span> {c.goal}
          </p>
        )}
      </section>

      <StageTracker stage={c.stage} />

      {needsOnboarding && (
        <Link
          href="/portal/onboarding"
          className="pop-in block rounded-2xl border border-gold/60 bg-gradient-to-r from-gold/20 to-gold/5 p-6 md:p-8 hover:border-gold transition-colors"
          style={{ animationDelay: '0.5s' }}
        >
          <p className="font-block text-2xl md:text-3xl uppercase">Start your onboarding</p>
          <p className="text-white/75 mt-2">About 5 minutes. Tells us your goals, brand and who approves things so we can start building.</p>
          <span className="mt-4 inline-flex items-center gap-2 text-gold font-semibold">
            Let’s go <ArrowRight size={18} aria-hidden="true" />
          </span>
        </Link>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <section className="card p-6">
          <h2 className="font-block text-xl uppercase mb-1">
            Your <span className="text-gold">to-dos</span>
          </h2>
          <p className="text-sm text-white/55 mb-4">
            {mine.length === 0 ? 'Nothing needed from you right now. Nice.' : 'What we need from you to keep things moving.'}
          </p>
          <TodoList steps={mine} />
        </section>

        <section className="card p-6">
          <h2 className="font-block text-xl uppercase mb-1">
            What we’re <span className="text-gold">working on</span>
          </h2>
          <p className="text-sm text-white/55 mb-4">{ours.length === 0 ? 'Nothing open on our side.' : 'Our next steps for you.'}</p>
          <ul className="space-y-3">
            {ours.map((s) => (
              <li key={s.id} className="flex gap-3 items-start">
                <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-gold animate-pulse flex-shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-white/90">{s.title}</div>
                  {s.due_at && (
                    <div className="text-xs text-white/45">
                      Target {new Date(s.due_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <div className="flex items-end justify-between mb-4">
          <h2 className="font-block text-xl uppercase">
            Keep <span className="text-gold">learning</span>
          </h2>
          <Link href="/portal/learn" className="text-sm text-gold">All lessons →</Link>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {MODULES.map((m) => {
            const p = progress.find((x) => x.module === m.id)
            const pct = Math.round(
              (((p?.known?.length ?? 0) / m.cards.length) * 0.5 + ((p?.quiz_best ?? 0) / m.quiz.length) * 0.5) * 100,
            )
            return (
              <Link key={m.id} href={`/portal/learn/${m.id}`} className="card p-5 block hover:border-gold/50">
                <div className="text-sm font-semibold mb-3">{m.title}</div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-white/50 mt-2">{pct}% complete</div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-block text-xl uppercase mb-4">
          What’s been <span className="text-gold">done</span>
        </h2>
        <ol className="space-y-4 border-l border-gold/30 pl-5">
          {activity.map((a) => (
            <li key={a.id} className="relative">
              <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
              <div className="text-white/85 whitespace-pre-wrap">{a.body}</div>
              <div className="text-xs text-white/40">{fmt(a.created_at)}</div>
            </li>
          ))}
          {activity.length === 0 && <li className="text-white/50">Your project history will appear here.</li>}
        </ol>
      </section>
    </div>
  )
}
