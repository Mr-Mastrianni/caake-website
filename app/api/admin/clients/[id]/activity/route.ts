import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin-auth'
import { getClient, logActivity } from '@/lib/clients'
import { touchClient } from '@/lib/db'

const UUID = /^[0-9a-f-]{36}$/i
const Body = z.object({ body: z.string().trim().min(1).max(4000), visible: z.boolean() })

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  if (!(await getClient(params.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await logActivity(params.id, 'note', parsed.data.body, parsed.data.visible, `admin:${admin.email}`)
  await touchClient(params.id)
  return NextResponse.json({ ok: true })
}
