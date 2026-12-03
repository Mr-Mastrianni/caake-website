import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/admin-auth'
import { PREVIEW_COOKIE } from '@/lib/portal-auth'

const UUID = /^[0-9a-f-]{36}$/i

// Lets an admin see the portal exactly as this client does.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdminApi()
  if (response) return response
  if (!UUID.test(params.id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const res = NextResponse.redirect(new URL('/portal', req.url))
  res.cookies.set(PREVIEW_COOKIE, params.id, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60 * 60 })
  return res
}
