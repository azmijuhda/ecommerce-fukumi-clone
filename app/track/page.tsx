'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrackOrderPage() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const router = useRouter();

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceNumber) {
      toast.error('Silakan masukkan nomor invoice Anda.');
      return;
    }
    // Arahkan ke halaman detail order
    router.push(`/order/${invoiceNumber.toUpperCase()}`);
  };

  return (
    <div className="bg-white min-h-[60vh] flex items-center justify-center">
      <section className="py-16 w-full max-w-lg mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Lacak Pesanan Anda
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Masukkan nomor invoice (Contoh: INV-XXXXXXX) untuk melihat status pesanan Anda.
        </p>
        <form onSubmit={handleTrackOrder} className="flex gap-2">
          <input 
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            placeholder="Masukkan nomor invoice"
            className="flex-1 w-full px-4 py-3 border rounded-lg focus:border-[#369d66] focus:shadow-[0_0_0_1px_#369d66] focus:ring-0 focus:outline-none"
          />
          <button 
            type="submit"
            className="bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
          >
            <Search size={18} />
            Lacak
          </button>
        </form>
      </section>
    </div>
  );
}