import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requirePortalPage } from '@/lib/portal-auth'
import { listProgress } from '@/lib/clients'
import { getModule } from '@/lib/learning'
import { NotLinked } from '@/components/portal/not-linked'
import { ModuleStudy } from '@/components/portal/module-study'

export const dynamic = 'force-dynamic'

export default async function ModulePage({ params }: { params: { module: string } }) {
  const user = await requirePortalPage()
  if (!user) return <NotLinked />
  const mod = getModule(params.module)
  if (!mod) notFound()
  const p = (await listProgress(user.client.id)).find((x) => x.module === mod.id)
  return (
    <div className="space-y-6">
      <Link href="/portal/learn" className="text-sm text-white/60 hover:text-gold">← All lessons</Link>
      <h1 className="font-block text-3xl md:text-5xl uppercase leading-tight">{mod.title}</h1>
      <ModuleStudy mod={mod} initialKnown={p?.known ?? []} initialBest={p?.quiz_best ?? null} />
    </div>
  )
}
