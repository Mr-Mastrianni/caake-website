import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin-auth'
import { addStep, getClient, isStage } from '@/lib/clients'

const UUID = /^[0-9a-f-]{36}$/i
const Body = z.object({
  title: z.string().trim().min(1).max(300),
  detail: z.string().trim().max(2000).optional(),
  owner: z.enum(['us', 'client']),
  stage: z.string().refine(isStage).optional(),
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
})

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const c = await getClient(params.id)
  if (!c) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const d = parsed.data
  const step = await addStep({
    client_id: c.id,
    stage: d.stage || c.stage,
    title: d.title,
    detail: d.detail || null,
    owner: d.owner,
    due_at: d.due ? `${d.due}T17:00:00-05:00` : null,
  })
  return NextResponse.json(step)
}
