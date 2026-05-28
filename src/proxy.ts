import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const token = request.cookies.get('auth_token');
  const isAuthPage = request.nextUrl.pathname.startsWith('/login') || 
                     request.nextUrl.pathname.startsWith('/register');

  // Om användaren försöker nå skyddat innehåll utan token
  // Bortkommenterat för att kunna återanvända den senare
  // if (!token && !isAuthPage) {
  //   return NextResponse.redirect(new URL('/login', request.url));
  // }

  // Om användaren är inloggad men försöker gå till login/register
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/explore', request.url));
  }

  return NextResponse.next();
}

// Vilka rutter ska middleware kontrollera?
export const config = {
  matcher: ['/explore/:path*', '/login', '/register'],
}