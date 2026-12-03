import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin-auth'
import { deleteStep, setStepStatus } from '@/lib/clients'

const UUID = /^[0-9a-f-]{36}$/i
const Body = z.object({ status: z.enum(['todo', 'done']) })

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const s = await setStepStatus(params.id, parsed.data.status, `admin:${admin.email}`)
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(s)
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await deleteStep(params.id)
  return NextResponse.json({ ok: true })
}
