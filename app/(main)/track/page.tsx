'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, PackageSearch, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrackOrderPage() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const router = useRouter();

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInvoice = invoiceNumber.trim();

    if (!trimmedInvoice) {
      toast.error('Silakan masukkan nomor invoice Anda.');
      return;
    }

    // Arahkan ke halaman detail order
    router.push(`/order/${trimmedInvoice.toUpperCase()}`);
  };

  return (
    // Menggunakan min-h-screen dan flex-col agar form selalu berada di tengah layar dengan proporsional
    <div className="bg-gray-50/80 min-h-screen pt-[100px] md:pt-[120px] pb-24 relative overflow-hidden flex items-center justify-center flex-col">

      {/* Dekorasi Latar Artistik (Ambient Blur) untuk kesan Premium */}
      <div className="absolute top-20 right-0 w-[400px] h-[400px] bg-green-300/10 rounded-full blur-[100px] pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
      <div className="absolute bottom-20 left-0 w-[300px] h-[300px] bg-[#0E5B31]/5 rounded-full blur-[80px] pointer-events-none -translate-x-1/3 translate-y-1/3"></div>

      <div className="container mx-auto px-4 relative z-10 w-full max-w-xl">

        {/* KARTU FORM LACAK PESANAN */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-gray-100 p-8 md:p-12 relative overflow-hidden">

          {/* Garis aksen hijau di atas kartu */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-[#0E5B31]"></div>

          <div className="flex flex-col items-center text-center mb-8 pt-4">
            <div className="w-20 h-20 bg-green-50 text-[#0E5B31] rounded-[1.5rem] flex items-center justify-center mb-6 shadow-sm border border-green-100 rotate-3 hover:rotate-0 transition-transform duration-300">
              <PackageSearch size={36} />
            </div>
            <h1 className="text-2xl md:text-2xl font-black text-gray-900 mb-3 tracking-tight">
              Lacak Pesanan
            </h1>
            <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-md">
              Masukkan nomor invoice pesanan Anda untuk memantau status pengiriman secara <span className="font-semibold text-gray-700">real-time</span>.
            </p>
          </div>

          <form onSubmit={handleTrackOrder} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="invoice" className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                Nomor Invoice
              </label>
              <div className="relative">
                <input
                  id="invoice"
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="Contoh: INV-XXXXXXX"
                  // Input dibuat lebih besar (py-4) dengan font monospace agar nomor invoice mudah dibaca
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all font-mono text-base tracking-wider uppercase"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full flex items-center justify-center gap-2 bg-[#0E5B31] text-white py-4 rounded-2xl font-bold text-lg hover:-translate-y-1 shadow-[0_8px_20px_rgba(14,91,49,0.25)] hover:shadow-[0_12px_25px_rgba(14,91,49,0.35)] transition-all duration-300"
            >
              Cari Pesanan
              <ArrowRight size={20} />
            </button>
          </form>

          {/* Bantuan Teks di Bawah Form */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400 font-medium leading-relaxed">
              Nomor invoice dapat Anda temukan pada <strong className="text-gray-500">Email Konfirmasi Pesanan</strong> atau di halaman detail setelah proses checkout berhasil.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}