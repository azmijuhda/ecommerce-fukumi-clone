'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';
import { FullOrder, ApiDetailResponse } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Copy, Upload, CheckCircle, ArrowLeft, ReceiptText, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import LocalDate from '@/components/LocalDate';

const formatRupiah = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(num);
};

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function PaymentPage() {
    const params = useParams();
    const router = useRouter();
    const orderNumber = Array.isArray(params.orderNumber) ? params.orderNumber[0] : params.orderNumber;

    const [order, setOrder] = useState<FullOrder | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [loading, setLoading] = useState(true);

    const [isExpired, setIsExpired] = useState(false);

    const waNumber = "6281130777887";
    const helpMessage = `Halo Admin, saya butuh bantuan untuk order #${order?.order_number}`;
    const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(helpMessage)}`;

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await apiClient.get<ApiDetailResponse<FullOrder>>(`/track-order/${orderNumber}`);
                const data = response.data.order;
                setOrder(data);
                if (data.payment_expired) {
                    const expiredTime = new Date(data.payment_expired).getTime();
                    const now = new Date().getTime();
                    if (now > expiredTime) {
                        setIsExpired(true);
                    }
                }
            } catch (err) {
                toast.error("Gagal memuat data pesanan.");
            } finally {
                setLoading(false);
            }
        };
        if (orderNumber) fetchOrder();
    }, [orderNumber]);

    const handleCopy = (text: string, type: string) => {
        navigator.clipboard.writeText(text);
        toast.success(type == 'rekening' ? "Nomor rekening berhasil disalin." : "Nominal berhasil disalin.");
    };

    const handleUploadProof = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !order) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('payment_proof', file);

        try {
            await apiClient.post(`/order/${order.order_number}/upload-payment-proof`, formData, {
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
        <div className="bg-gray-50 min-h-screen py-12 pt-25">
            <div className="container mx-auto px-4 max-w-2xl">

                <Link href={`/order/${order.order_number}`} className="flex items-center text-gray-500 hover:text-primary mb-6">
                    <ArrowLeft size={20} className="mr-2" /> Kembali ke Detail Pesanan
                </Link>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                    <div className={`p-6 text-white text-center ${isExpired ? 'bg-red-600' : 'bg-primary'}`}>
                        <h1 className="text-2xl font-bold mb-1">
                            {isExpired ? 'Waktu Pembayaran Habis' : 'Selesaikan Pembayaran'}
                        </h1>

                        {isExpired ? (
                            <div className="mt-2 flex items-center justify-center gap-2 text-red-100">
                                <XCircle size={20} />
                                <span className="text-sm">Pesanan otomatis dibatalkan</span>
                            </div>
                        ) : (
                            <>
                                <p className="opacity-90 text-sm">Batas Waktu: {formatDate(order.payment_expired)}</p>
                                <div className="mt-4 bg-white/20 py-2 px-6 rounded-lg inline-flex items-center gap-3">
                                    <span className="text-2xl font-bold">{formatRupiah(order.grand_total_amount)}</span>
                                    <button onClick={() => handleCopy(order.grand_total_amount.toString(), 'nominal')} className="hover:text-gray-200 transition-colors">
                                        <Copy size={20} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="p-6 space-y-8">

                        {isExpired ? (
                            // TAMPILAN JIKA EXPIRED
                            <div className="text-center py-8">
                                <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Clock size={40} className="text-red-500" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Maaf, Anda terlambat melakukan pembayaran.</h3>
                                <p className="opacity-90 text-sm">
                                    Batas Waktu: <LocalDate dateString={order.payment_expired} />
                                </p>
                                <Link href="/shop" className="inline-block bg-primary hover:bg-primary-dark text-white font-bold py-3 px-8 rounded-lg transition-colors">
                                    Belanja Lagi
                                </Link>
                            </div>
                        ) : (
                            <>
                                {/* Info Rekening */}
                                <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                                    <p className="text-m text-yellow-800 font-semibold mb-3">Silakan transfer ke:</p>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="text-gray-600 text-sm">{order.payment_bank}</p>
                                            <p className="text-2xl font-bold text-gray-900 tracking-wide my-1">{order.payment_account_number}</p>
                                            <p className="text-gray-600 text-sm uppercase">{order.payment_account_holder}</p>
                                        </div>
                                        <button onClick={() => handleCopy(order.payment_account_number, 'rekening')} className="p-2 text-yellow-800 bg-white rounded-lg shadow-sm hover:bg-blue-50">
                                            <Copy size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Form Upload */}
                                <div>
                                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <ReceiptText size={20} className="text-primary" /> Konfirmasi Pembayaran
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
                                                        <CheckCircle size={32} className="mb-2" />
                                                        {file.name}
                                                    </div>
                                                ) : (
                                                    <div className="text-gray-500 flex flex-col items-center">
                                                        <Upload size={32} className="mb-2 text-gray-400" />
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
                            </>
                        )}
                    </div>
                </div>
            </div>
            <div className="text-center mt-8">
                <p className="text-sm text-gray-500">
                    Butuh bantuan?{' '}
                    <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                    >
                        Hubungi Admin via WhatsApp
                    </a>
                </p>
            </div>
        </div>
    );
}