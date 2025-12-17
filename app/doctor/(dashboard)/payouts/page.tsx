'use client';

import { useState } from 'react';
import { 
  Wallet, 
  History, 
  CreditCard, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  XCircle,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

// --- Tipe Data Mock ---
interface PayoutHistory {
  id: string;
  date: string;
  amount: number;
  bank_name: string;
  account_number: string;
  status: 'pending' | 'processed' | 'rejected';
  note?: string; // Misal: "Transfer berhasil Ref: 123456"
}

// --- Data Dummy ---
const MOCK_HISTORY: PayoutHistory[] = [
  { id: 'PO-004', date: '2025-12-10', amount: 1500000, bank_name: 'BCA', account_number: '**** 8887', status: 'pending' },
  { id: 'PO-003', date: '2025-11-25', amount: 2300000, bank_name: 'BCA', account_number: '**** 8887', status: 'processed', note: 'Transfer via KlikBCA' },
  { id: 'PO-002', date: '2025-11-10', amount: 850000, bank_name: 'BCA', account_number: '**** 8887', status: 'processed', note: 'Transfer Berhasil' },
  { id: 'PO-001', date: '2025-10-25', amount: 500000, bank_name: 'BCA', account_number: '**** 8887', status: 'rejected', note: 'Nomor rekening salah' },
];

export default function PayoutPage() {
  const [isLoading, setIsLoading] = useState(false);
  
  // Data Wallet (Nanti dari API)
  const availableBalance = 3500000; // Saldo Bisa Ditarik
  const pendingPayout = 1500000;    // Sedang diajukan
  const minWithdraw = 100000;       // Minimal penarikan

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const handleRequestPayout = () => {
    if (availableBalance < minWithdraw) {
        toast.error(`Minimal pencairan adalah ${formatRupiah(minWithdraw)}`);
        return;
    }

    // Simulasi API Call
    if (confirm(`Ajukan pencairan dana sebesar ${formatRupiah(availableBalance)} ke rekening terdaftar?`)) {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            toast.success('Permintaan pencairan berhasil dikirim!');
            // Di sini nanti reload data / refresh page
        }, 1500);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dompet & Pencairan</h1>
          <p className="text-gray-500 text-sm">Kelola saldo Cashback dan riwayat penarikan dana Anda.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KIRI: KARTU SALDO & REKENING (2/3 Lebar) */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* 1. KARTU SALDO UTAMA */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                {/* Background Pattern Hiasan */}
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-green-400 opacity-10 rounded-full blur-xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <p className="text-gray-400 text-sm font-medium mb-1 flex items-center gap-2">
                            <Wallet size={16} /> Saldo Tersedia
                        </p>
                        <h2 className="text-4xl font-bold tracking-tight">{formatRupiah(availableBalance)}</h2>
                        <p className="text-xs text-gray-400 mt-2">
                            *Cashback masuk ke saldo setelah pesanan berstatus Selesai.
                        </p>
                    </div>
                    
                    <button 
                        onClick={handleRequestPayout}
                        disabled={isLoading || availableBalance < minWithdraw}
                        className="bg-primary hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-green-900/20 transition-all active:scale-95 flex items-center gap-2"
                    >
                        {isLoading ? 'Memproses...' : 'Tarik Dana Sekarang'}
                        <ArrowRight size={18} />
                    </button>
                </div>
            </div>

            {/* 2. STATISTIK KECIL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-yellow-100 p-3 rounded-full text-yellow-600">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Sedang Diproses</p>
                        <p className="text-xl font-bold text-gray-800">{formatRupiah(pendingPayout)}</p>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                        <History size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Dicairkan</p>
                        <p className="text-xl font-bold text-gray-800">{formatRupiah(15000000)}</p>
                    </div>
                </div>
            </div>

            {/* 3. RIWAYAT TABEL */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="font-bold text-gray-800">Riwayat Penarikan</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500 border-b">
                            <tr>
                                <th className="px-6 py-3 font-medium">ID</th>
                                <th className="px-6 py-3 font-medium">Tanggal</th>
                                <th className="px-6 py-3 font-medium">Nominal</th>
                                <th className="px-6 py-3 font-medium">Tujuan</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {MOCK_HISTORY.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-gray-600">{item.id}</td>
                                    <td className="px-6 py-4">{item.date}</td>
                                    <td className="px-6 py-4 font-bold">{formatRupiah(item.amount)}</td>
                                    <td className="px-6 py-4 text-gray-600">{item.bank_name} {item.account_number}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize
                                            ${item.status === 'processed' ? 'bg-green-100 text-green-700' : 
                                              item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                                              'bg-red-100 text-red-700'}`}>
                                            {item.status === 'processed' && <CheckCircle size={12}/>}
                                            {item.status === 'pending' && <Clock size={12}/>}
                                            {item.status === 'rejected' && <XCircle size={12}/>}
                                            {item.status === 'processed' ? 'Berhasil' : 
                                             item.status === 'pending' ? 'Menunggu' : 'Ditolak'}
                                        </span>
                                        {item.note && <div className="text-[10px] text-gray-400 mt-1">{item.note}</div>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

        {/* KANAN: INFO REKENING & FAQ (1/3 Lebar) */}
        <div className="space-y-6">
            
            {/* KARTU REKENING */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800">Rekening Tujuan</h3>
                    <button className="text-xs text-primary font-bold hover:underline">Ubah</button>
                </div>
                
                <div className="p-4 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl text-white shadow-lg mb-4">
                    <div className="flex justify-between items-start mb-6">
                        <CreditCard className="opacity-80" />
                        <span className="font-mono text-lg font-bold italic opacity-90">BCA</span>
                    </div>
                    <p className="font-mono text-xl tracking-widest mb-1">1234 5678 9012</p>
                    <p className="text-xs opacity-75 uppercase">A.N DR. FUKUMI INDONESIA</p>
                </div>
                
                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p className="flex gap-2">
                        <AlertCircle size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
                        Pastikan nama pemilik rekening sesuai dengan nama pada kartu identitas Anda untuk menghindari penolakan.
                    </p>
                </div>
            </div>

            {/* KARTU FAQ / INFO */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-4">Informasi Pencairan</h3>
                <ul className="space-y-4 text-sm text-gray-600">
                    <li className="flex gap-3">
                        <div className="bg-green-100 p-1.5 rounded-full text-primary h-fit"><CheckCircle size={14}/></div>
                        <span>Minimal penarikan dana adalah <strong>Rp 100.000</strong>.</span>
                    </li>
                    <li className="flex gap-3">
                        <div className="bg-green-100 p-1.5 rounded-full text-primary h-fit"><CheckCircle size={14}/></div>
                        <span>Proses pencairan memakan waktu <strong>1-3 hari kerja</strong> (tidak termasuk Sabtu/Minggu).</span>
                    </li>
                    <li className="flex gap-3">
                        <div className="bg-green-100 p-1.5 rounded-full text-primary h-fit"><CheckCircle size={14}/></div>
                        <span>Biaya admin transfer antar bank ditanggung oleh penerima (jika ada).</span>
                    </li>
                </ul>
            </div>

        </div>
      </div>
    </div>
  );
}