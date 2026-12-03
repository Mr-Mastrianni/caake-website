import { NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'
import { requireAdminApi } from '@/lib/admin-auth'
import { getClient, markInvited } from '@/lib/clients'

const UUID = /^[0-9a-f-]{36}$/i

// Sends a Clerk invitation email. With Clerk in Restricted sign-up mode, only invited
// people can create an account, and the portal only shows the client whose email matches.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const c = await getClient(params.id)
  if (!c) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!c.email) return NextResponse.json({ error: 'Add an email for this client first.' }, { status: 400 })

  const origin = new URL(req.url).origin
  try {
    const cc = await clerkClient()
    await cc.invitations.createInvitation({
      emailAddress: c.email,
      redirectUrl: `${origin}/sign-up`,
      ignoreExisting: true,
      notify: true,
    })
    await markInvited(c.id, `admin:${admin.email}`)
    return NextResponse.json({ ok: true, message: `Invitation emailed to ${c.email}.` })
  } catch (e: unknown) {
    const msg = JSON.stringify((e as { errors?: unknown })?.errors ?? (e instanceof Error ? e.message : e))
    if (/already|exists|identifier/i.test(msg)) {
      await markInvited(c.id, `admin:${admin.email}`)
      return NextResponse.json({
        ok: true,
        message: `${c.email} already has an account. They can sign in at ${origin}/sign-in and will see their portal.`,
      })
    }
    console.error('invite failed', msg)
    return NextResponse.json({ error: 'Could not send the invitation. Check Clerk settings.' }, { status: 500 })
  }
}
