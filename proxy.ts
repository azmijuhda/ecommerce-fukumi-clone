import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // 1. Ambil token dan role dari cookies
  const token = request.cookies.get('token')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  const { pathname } = request.nextUrl;

  if (pathname === '/doctor/login') {
    if (token && userRole === 'doctor') {
      return NextResponse.redirect(new URL('/doctor/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // --- PROTEKSI SEMUA HALAMAN /doctor ---
  if (!token) {
    return NextResponse.redirect(new URL('/doctor/login', request.url));
  }

  if (userRole !== 'doctor') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

// Tentukan route mana saja yang dicek oleh middleware ini
export const config = {
  matcher: ['/doctor/:path*'],
};