import { NextResponse } from 'next/server'
import { PREVIEW_COOKIE } from '@/lib/portal-auth'

export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL('/admin/clients', req.url))
  res.cookies.delete(PREVIEW_COOKIE)
  return res
}
