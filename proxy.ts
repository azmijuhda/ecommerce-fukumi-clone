import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // 1. Ambil token dan role dari cookies
  const token = request.cookies.get('token')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  
  const { pathname } = request.nextUrl;

  // ============================================================
  // A. PROTEKSI ROUTE DOCTOR
  // ============================================================
  if (pathname.startsWith('/doctor')) {
      
      // 1. Jika akses halaman Login
      if (pathname === '/doctor/login') {
        // Kalau sudah login sebagai doctor, lempar ke dashboard
        if (token && userRole === 'doctor') {
          return NextResponse.redirect(new URL('/doctor/dashboard', request.url));
        }
        return NextResponse.next();
      }

      // 2. Jika akses halaman selain Login (Dashboard, dll)
      if (!token) {
        return NextResponse.redirect(new URL('/doctor/login', request.url));
      }

      if (userRole !== 'doctor') {
        // Ada token tapi bukan doctor (misal HCE iseng buka link doctor) -> Tendang ke Home
        return NextResponse.redirect(new URL('/', request.url));
      }
  }

  // ============================================================
  // B. PROTEKSI ROUTE HCE (BARU)
  // ============================================================
  if (pathname.startsWith('/hce')) {

      // 1. Jika akses halaman Login HCE
      if (pathname === '/hce/login') {
        // Kalau sudah login sebagai hce, lempar ke dashboard hce
        if (token && userRole === 'hce') {
           return NextResponse.redirect(new URL('/hce/dashboard', request.url));
        }
        return NextResponse.next();
      }

      // 2. Jika akses halaman Dashboard HCE dsb
      if (!token) {
         // Belum login -> Lempar ke Login HCE
         return NextResponse.redirect(new URL('/hce/login', request.url));
      }

      if (userRole !== 'hce') {
         // Ada token tapi bukan hce (misal Doctor iseng buka link hce) -> Tendang ke Home
         return NextResponse.redirect(new URL('/', request.url));
      }
  }

  return NextResponse.next();
}

// Tentukan route mana saja yang dicek oleh middleware ini
export const config = {
  matcher: [
    '/doctor/:path*', 
    '/hce/:path*'
  ],
};