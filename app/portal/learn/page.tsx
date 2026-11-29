import Link from 'next/link'
import { requirePortalPage } from '@/lib/portal-auth'
import { listProgress } from '@/lib/clients'
import { MODULES } from '@/lib/learning'
import { LiquidText } from '@/components/liquid-text'
import { NotLinked } from '@/components/portal/not-linked'

export const dynamic = 'force-dynamic'

export default async function LearnPage() {
  const user = await requirePortalPage()
  if (!user) return <NotLinked />
  const progress = await listProgress(user.client.id)

  return (
    <div className="space-y-8">
      <LiquidText
        lines={[
          { text: 'Learn &', tone: 'chrome' },
          { text: 'level up.', tone: 'gold' },
        ]}
        style={{ fontSize: 'clamp(2.2rem, 7vw, 4.5rem)' }}
      />
      <p className="text-lg text-white/75 max-w-2xl">
        Short flashcards and a 4-question quiz for each topic. Your progress saves automatically, and finishing a quiz
        checks off the matching to-do.
      </p>
      <div className="grid md:grid-cols-3 gap-5">
        {MODULES.map((m, i) => {
          const p = progress.find((x) => x.module === m.id)
          const known = p?.known?.length ?? 0
          const best = p?.quiz_best
          return (
            <Link key={m.id} href={`/portal/learn/${m.id}`} className="card p-6 flex flex-col pop-in hover:border-gold/60" style={{ animationDelay: `${0.4 + i * 0.12}s` }}>
              <span className="font-block text-4xl text-gold/40">0{i + 1}</span>
              <h2 className="font-block text-xl uppercase mt-2">{m.title}</h2>
              <p className="text-sm text-white/65 mt-2 flex-1">{m.blurb}</p>
              <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-white/5 p-2">
                  <dt className="text-white/45 text-xs">Flashcards</dt>
                  <dd className="font-semibold">{known}/{m.cards.length} known</dd>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <dt className="text-white/45 text-xs">Quiz best</dt>
                  <dd className="font-semibold">{best == null ? 'Not taken' : `${best}/${m.quiz.length}`}</dd>
                </div>
              </dl>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
