import { NextResponse } from 'next/server'
import { requirePortalApi } from '@/lib/portal-auth'
import { getStep, setStepStatus } from '@/lib/clients'
import { touchClient } from '@/lib/db'

const UUID = /^[0-9a-f-]{36}$/i

// Clients can only mark their OWN client-owned steps done.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const { user, response } = await requirePortalApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const s = await getStep(params.id)
  if (!s || s.client_id !== user.client.id || s.owner !== 'client') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  await setStepStatus(s.id, 'done', user.actor)
  if (!user.previewing) await touchClient(user.client.id)
  return NextResponse.json({ ok: true })
}
