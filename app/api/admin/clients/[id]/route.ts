import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin-auth'
import { isStage, updateClient } from '@/lib/clients'

const UUID = /^[0-9a-f-]{36}$/i
const Body = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  email: z.string().trim().email().max(320).optional(),
  company: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(4000).optional(),
  service: z.string().trim().max(200).optional(),
  goal: z.string().trim().max(1000).optional(),
  stage: z.string().refine(isStage).optional(),
})

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const d = parsed.data
  const c = await updateClient(params.id, { ...d, stage: d.stage && isStage(d.stage) ? d.stage : undefined }, `admin:${admin.email}`)
  if (!c) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(c)
}
