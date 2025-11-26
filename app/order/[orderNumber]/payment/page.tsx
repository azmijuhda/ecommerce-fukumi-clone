'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';
import { FullOrder, ApiDetailResponse } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Copy, Upload, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const formatRupiah = (amount: number | string) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = Array.isArray(params.orderNumber) ? params.orderNumber[0] : params.orderNumber;

  const [order, setOrder] = useState<FullOrder | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await apiClient.get<ApiDetailResponse<FullOrder>>(`/order/${orderNumber}`);
        setOrder(response.data.data);
      } catch (err) {
        toast.error("Gagal memuat data pesanan.");
      } finally {
        setLoading(false);
      }
    };
    if (orderNumber) fetchOrder();
  }, [orderNumber]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Nomor disalin!");
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !order) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('payment_proof', file);

    try {
        await apiClient.post(`/order/${order.order_number}/upload-proof`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Bukti transfer terkirim!");
        // Setelah upload sukses, kembalikan user ke halaman Status Order
        router.push(`/order/${order.order_number}`);
    } catch (error) {
        toast.error("Gagal mengunggah bukti transfer.");
        setIsUploading(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Memuat...</div>;
  if (!order) return <div className="p-10 text-center">Order tidak ditemukan</div>;

  // Jika sudah lunas atau menunggu konfirmasi, langsung lempar ke halaman status
  if (order.payment_status !== 'pending') {
      router.push(`/order/${order.order_number}`);
      return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        
        <Link href={`/order/${order.order_number}`} className="flex items-center text-gray-500 hover:text-primary mb-6">
            <ArrowLeft size={20} className="mr-2" /> Kembali ke Detail Pesanan
        </Link>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
            <div className="bg-primary p-6 text-white text-center">
                <h1 className="text-2xl font-bold mb-1">Selesaikan Pembayaran</h1>
                <p className="opacity-90 text-sm">Batas Waktu: 24 Jam</p>
                <div className="mt-4 bg-white/20 py-2 px-6 rounded-lg inline-block">
                    <span className="text-2xl font-bold">{formatRupiah(order.grand_total_amount)}</span>
                </div>
            </div>

            <div className="p-6 space-y-8">
                 {/* Info Rekening */}
                 <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                    <p className="text-sm text-blue-700 font-semibold mb-3">Silakan transfer ke:</p>
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-gray-600 text-sm">{order.payment_bank}</p>
                            <p className="text-2xl font-bold text-gray-900 tracking-wide my-1">{order.payment_account_number}</p>
                            <p className="text-gray-600 text-sm uppercase">a.n {order.payment_account_holder}</p>
                        </div>
                        <button onClick={() => handleCopy(order.payment_account_number)} className="p-2 text-blue-600 bg-white rounded-lg shadow-sm hover:bg-blue-50">
                            <Copy size={20} />
                        </button>
                    </div>
                </div>

                {/* Form Upload */}
                <div>
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Upload size={20} className="text-primary"/> Konfirmasi Pembayaran
                    </h3>
                    <form onSubmit={handleUploadProof} className="space-y-4">
                        <div className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${file ? 'border-primary bg-green-50' : 'border-gray-300 hover:border-primary'}`}>
                             <input 
                                type="file" 
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="hidden" 
                                id="file-upload"
                                accept="image/*"
                            />
                            <label htmlFor="file-upload" className="cursor-pointer w-full h-full block">
                                {file ? (
                                    <div className="text-primary font-medium flex flex-col items-center">
                                        <CheckCircle size={32} className="mb-2"/>
                                        {file.name}
                                    </div>
                                ) : (
                                    <div className="text-gray-500 flex flex-col items-center">
                                        <Upload size={32} className="mb-2 text-gray-400"/>
                                        <span className="font-medium">Klik untuk upload bukti transfer</span>
                                        <span className="text-xs mt-1">JPG, PNG (Max 2MB)</span>
                                    </div>
                                )}
                            </label>
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={!file || isUploading}
                            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl disabled:bg-gray-300 transition-colors"
                        >
                            {isUploading ? 'Mengirim...' : 'Kirim Bukti Transfer'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}