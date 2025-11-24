'use client'; // Wajib, karena kita perlu akses browser (URL & Cookies)

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';

// Nama cookie yang akan kita simpan
const REFERRAL_COOKIE_KEY = 'fukumi_ref';

export default function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    // 1. Cek apakah ada parameter 'ref' di URL
    const referralCode = searchParams.get('ref');

    if (referralCode) {
      // 2. Jika ada, simpan ke Cookie selama 30 hari
      Cookies.set(REFERRAL_COOKIE_KEY, referralCode, { 
        expires: 30, // Cookie berlaku 30 hari
        path: '/',    // Berlaku di semua halaman website
      });
      console.log(`Cookie Referral Disimpan: ${referralCode}`);
    }
  }, [searchParams]); // Jalankan setiap kali parameter URL berubah

  // Komponen ini tidak menampilkan apapun (invisible)
  return null;
}