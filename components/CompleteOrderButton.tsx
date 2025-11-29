'use client';

import { useState } from 'react';
import apiClient from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { CheckSquare, AlertCircle } from 'lucide-react';

export default function CompleteOrderButton({ orderNumber }: { orderNumber: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // 1. Pisahkan logika proses ke fungsi tersendiri
  const processCompletion = async () => {
    setIsLoading(true);
    try {
      await apiClient.post(`/order/${orderNumber}/mark-complete`);
      
      toast.success('Terima kasih! Pesanan selesai.');
      router.refresh(); 
    } catch (error) {
      toast.error('Gagal menyelesaikan pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Buat fungsi untuk memunculkan Custom Toast
  const showConfirmation = () => {
    toast((t) => (
      <div className="flex flex-col gap-3 min-w-[250px]">
        {/* Header Toast */}
        <div className="flex items-start gap-3">
            <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full">
                <AlertCircle size={20} />
            </div>
            <div>
                <p className="font-bold text-gray-800">Konfirmasi Pesanan</p>
                <p className="text-sm text-gray-500 mt-1">
                    Pastikan paket sudah Anda terima dengan baik sebelum menyelesaikan pesanan.
                </p>
            </div>
        </div>
        
        {/* Tombol Aksi */}
        <div className="flex gap-2 justify-end mt-2 pt-2 border-t border-gray-100">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
          >
            Batal
          </button>
          <button
            onClick={() => {
              toast.dismiss(t.id); // Tutup toast
              processCompletion(); // Jalankan proses
            }}
            className="px-3 py-1.5 text-sm bg-primary text-white font-semibold rounded-md hover:bg-primary-dark transition-colors shadow-sm"
          >
            Ya, Terima
          </button>
        </div>
      </div>
    ), {
      duration: 5000, // Durasi tampil (5 detik)
      position: 'top-center',
      style: {
        background: '#fff',
        color: '#333',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        padding: '16px',
        borderRadius: '12px',
      },
    });
  };

  return (
    <button
      // 3. Panggil showConfirmation saat diklik
      onClick={showConfirmation}
      disabled={isLoading}
      className="mt-4 w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:bg-gray-400"
    >
      <CheckSquare size={18} />
      {isLoading ? 'Memproses...' : 'Pesanan Diterima'}
    </button>
  );
}