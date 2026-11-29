import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/admin-auth'
import { getClient, listSteps, logActivity, reminderDraft } from '@/lib/clients'
import { createMessage } from '@/lib/db'
import { SITE } from '@/lib/site'

const UUID = /^[0-9a-f-]{36}$/i

// Drafts (never sends) a reminder listing what the client still owes. It appears in Approvals.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const c = await getClient(params.id)
  if (!c) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!c.email) return NextResponse.json({ error: 'Add an email for this client first.' }, { status: 400 })
  const open = (await listSteps(c.id)).filter((s) => s.owner === 'client' && s.status === 'todo')
  if (open.length === 0) return NextResponse.json({ error: 'Nothing is waiting on this client right now.' }, { status: 400 })
  const d = reminderDraft(c, open, `${SITE.url}/portal`)
  await createMessage({ client_id: c.id, kind: 'reminder', agent: 'portal', to_email: c.email, subject: d.subject, body: d.body })
  await logActivity(c.id, 'reminder', `Reminder drafted for ${open.length} open item(s)`, false, `admin:${admin.email}`)
  return NextResponse.json({ ok: true })
}
