import 'server-only'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import type { Client } from '@/lib/db'
import { getClient, getClientByEmail } from '@/lib/clients'
import { getAdmin } from '@/lib/admin-auth'

export const PREVIEW_COOKIE = 'caake_portal_as'

export type PortalUser = { client: Client; email: string; actor: string; previewing: boolean }

/**
 * The client whose portal this signed-in person may see:
 * - an admin previewing a client (cookie set from /admin) sees that client, read-mostly
 * - otherwise, the client record whose email matches one of the user's VERIFIED emails
 * Fails closed (null) in every other case.
 */
export async function getPortalUser(): Promise<PortalUser | null> {
  const { userId } = await auth()
  if (!userId) return null

  const admin = await getAdmin()
  const asId = cookies().get(PREVIEW_COOKIE)?.value
  if (admin && asId && /^[0-9a-f-]{36}$/i.test(asId)) {
    const c = await getClient(asId)
    if (c) return { client: c, email: admin.email, actor: `admin:${admin.email}`, previewing: true }
  }

  const user = await currentUser()
  if (!user) return null
  for (const e of user.emailAddresses) {
    if (e.verification?.status !== 'verified') continue
    const c = await getClientByEmail(e.emailAddress)
    if (c) return { client: c, email: e.emailAddress, actor: `client:${e.emailAddress}`, previewing: false }
  }
  return null
}

export async function requirePortalPage(): Promise<PortalUser | null> {
  const { userId } = await auth()
  if (!userId) notFound()
  return getPortalUser() // null => signed in but not linked to a client; page shows a friendly message
}

export async function requirePortalApi(): Promise<
  { user: PortalUser; response?: undefined } | { user?: undefined; response: NextResponse }
> {
  const user = await getPortalUser()
  if (!user) return { response: NextResponse.json({ error: 'Not found' }, { status: 404 }) }
  return { user }
}
