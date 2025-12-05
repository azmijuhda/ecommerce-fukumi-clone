'use client';

import { useEffect, useState } from 'react';

interface LocalDateProps {
  dateString: string; // Format dari Laravel (biasanya ISO string atau YYYY-MM-DD HH:mm:ss)
}

export default function LocalDate({ dateString }: LocalDateProps) {
  const [formattedDate, setFormattedDate] = useState<string>('');

  useEffect(() => {
    // 1. Pastikan tanggal dibaca sebagai UTC+7 (WIB) jika formatnya belum ISO
    // Jika Laravel mengirim "2025-11-14 10:00:00", kita asumsikan itu WIB.
    let dateStr = dateString;
    
    // Cek apakah string mengandung info timezone (Z atau +). Jika tidak, tempelkan offset WIB (+07:00)
    if (!dateString.includes('Z') && !dateString.includes('+')) {
        dateStr = `${dateString}+07:00`;
    }

    const date = new Date(dateStr);

    // 2. Format menggunakan Intl.DateTimeFormat (Otomatis deteksi zona waktu user)
    const formatter = new Intl.NumberFormat('id-ID', { minimumIntegerDigits: 2 });
    
    const localDate = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short', // Ini akan menampilkan WIB / WITA / WIT otomatis
    }).format(date);

    setFormattedDate(localDate);
  }, [dateString]);

  // Render loading state atau tanggal default server saat proses hydration belum selesai
  // Supaya tidak error "Text content does not match server-rendered HTML"
  if (!formattedDate) return <span className="animate-pulse bg-gray-200 rounded w-32 h-4 inline-block"></span>;

  return <span>{formattedDate}</span>;
}