'use client'; 

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api'; // Pastikan path import ini sesuai project Anda

const REFERRAL_COOKIE_KEY = 'fukumi_ref';

export default function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    // 1. Cek apakah ada parameter 'ref' di URL
    const referralCode = searchParams.get('ref');

    if (referralCode) {
      Cookies.set(REFERRAL_COOKIE_KEY, referralCode, { 
        expires: 30, 
        path: '/',    
      });

      const trackScan = async () => {
        try {
            const formData = new URLSearchParams();
            // Mengirim key 'referral_code' sesuai value dari URL
            formData.append('referral_code', referralCode); 

            await apiClient.post('/scan-qrcode', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            
            // console.log("Scan tracked successfully");

        } catch (error: any) {
            if (error.status == 404) {
                return; 
            }
            console.error("Referral Tracking Error:", error);
        }
      };

      // Eksekusi fungsi tracking
      trackScan();
    }
  }, [searchParams]); 

  return null;
}