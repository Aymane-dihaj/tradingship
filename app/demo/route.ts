import { NextResponse, type NextRequest } from 'next/server'
import { DEMO_COOKIE } from '../../lib/demo'

// A link anyone can share. Signed-in users keep their account: the proxy drops this cookie.
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/overview', request.url))
  response.headers.set('Cache-Control', 'no-store')
  response.cookies.set(DEMO_COOKIE, '1', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24,
  })
  return response
}
