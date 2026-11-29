import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin-auth'
import { getClient, listActivity, listProgress, listSteps } from '@/lib/clients'
import { MODULES } from '@/lib/learning'
import { ClientDetail } from '@/components/admin/client-detail'

export const dynamic = 'force-dynamic'

export default async function ClientPage({ params }: { params: { id: string } }) {
  await requireAdminPage()
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound()
  const client = await getClient(params.id)
  if (!client) notFound()
  const [steps, activity, progress] = await Promise.all([
    listSteps(client.id),
    listActivity(client.id),
    listProgress(client.id),
  ])

  const learning = MODULES.map((m) => {
    const p = progress.find((x) => x.module === m.id)
    return {
      id: m.id,
      title: m.title,
      cardsKnown: p?.known?.length ?? 0,
      cardsTotal: m.cards.length,
      quizBest: p?.quiz_best ?? null,
      quizTotal: m.quiz.length,
      attempts: p?.quiz_attempts ?? 0,
    }
  })

  return (
    <div className="space-y-4">
      <Link href="/admin/clients" className="text-sm text-white/60 hover:text-gold">
        ← All clients
      </Link>
      <ClientDetail client={client} steps={steps} activity={activity} learning={learning} />
    </div>
  )
}
