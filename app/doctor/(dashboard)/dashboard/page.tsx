'use client';

import { useState, useEffect, forwardRef } from 'react';
import { 
  Wallet, 
  Users, 
  ShoppingBag, 
  Copy, 
  ArrowUpRight,
  Calendar,
  Package,
  Loader2,
  ArrowDownRight,
  Minus,
  Link
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api';

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// --- 1. UPDATE DEFINISI TIPE DATA ---
interface DashboardData {
  total_referral_link_visitors: {
    this_month: number;
    last_month: number;
    percentage_growth: string;
  };
  total_order: {
    this_month: number;
    today: number;
  };
  cashback: {
    this_month: string;
    last_month: string;
    percentage_growth: string;
    unpaid_cashback: string;
  };
  cashback_trend: {
    range_day: string; // "Grouping byDay"
    data: Array<{
      day: string;      // "Monday", "Tuesday", dst.
      cashback: string; // "Rp 38.000"
    }>;
  };
  last_order: {
    limit: number;
    data: Array<{
      order_number: string;
      date: string;
      products: string;
      total_price: string;
      total_cashback: string;
      status: string;
    }>;
  };
}

export default function DoctorDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Partner');
  const [referralCode, setReferralCode] = useState('');
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const baseUrl = "https://ecommerce.fukumi.co.id"; 

  const parseRupiah = (str: string) => {
    if (!str) return 0;
    const cleanStr = str.replace(/[^0-9]/g, '');
    return parseInt(cleanStr, 10) || 0;
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  useEffect(() => {
    const profileCookie = Cookies.get('doctor_data');
    if (profileCookie) {
        try {
            const user = JSON.parse(profileCookie);
            if (user.name) setUserName(user.name);
            if (user.doctor && user.doctor.referral_code) {
                setReferralCode(user.doctor.referral_code);
            } else {
                setReferralCode('BUD847');
            }
        } catch (e) {}
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate]);

  const fetchDashboardData = async (dateParam: Date) => {
    setLoading(true);
    try {
        const sessionId = Cookies.get('token');
        if (!sessionId) return; 

        const year = dateParam.getFullYear();
        const month = String(dateParam.getMonth() + 1).padStart(2, '0');
        const day = String(dateParam.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const formData = new URLSearchParams();
        formData.append('session_id', sessionId);
        formData.append('date', formattedDate);
        console.log("Fetching dashboard for date:", formData.get('date'));

        const response = await apiClient.post('/get-dashboard', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        if (response.data && response.data.status === true) {
            setDashboardData(response.data.data);
        }
    } catch (error) {
        console.error("Dashboard Error:", error);
        toast.error("Gagal memuat data dashboard.");
    } finally {
        setLoading(false);
    }
  };

  const handleCopyLink = () => {
    const link = `${baseUrl}?ref=${referralCode}`;
    navigator.clipboard.writeText(link);
    toast.success('Link referral berhasil disalin!');
  };

  // eslint-disable-next-line react/display-name
  const CustomDateInput = forwardRef(({ value, onClick }: any, ref: any) => (
    <button 
        onClick={onClick} 
        ref={ref}
        className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border shadow-sm text-sm text-gray-600 hover:bg-gray-50 transition-colors"
    >
        <Calendar size={16} />
        <span className="font-medium">Periode: {value}</span>
    </button>
  ));

  if (loading && !dashboardData) {
    return (
        <div className="h-[80vh] flex flex-col items-center justify-center gap-2 text-gray-400">
            <Loader2 className="animate-spin text-primary" size={40} />
            <p>Memuat data...</p>
        </div>
    );
  }

  if (!dashboardData) return <div className="p-10 text-center">Data tidak tersedia.</div>;

  // --- 2. UPDATE LOGIKA CHART DATA ---
  // API baru sudah urut (Senin -> Minggu), jadi tidak perlu .reverse()
  // Kita ambil 3 huruf pertama hari (Mon, Tue) untuk label X-Axis
  const chartData = dashboardData.cashback_trend.data.map(item => ({
      name: item.day.substring(0, 3), // "Monday" -> "Mon"
      fullName: item.day,             // "Monday" (untuk Tooltip)
      value: parseRupiah(item.cashback)
  })); 

  const GrowthIndicator = ({ value }: { value: string }) => {
    // 1. Hapus karakter non-angka (+, %) untuk dapat nilai float
    // Contoh: "+100.0%" -> 100.0, "-20.5%" -> -20.5
    const cleanValue = value.replace(/[+%]/g, '');
    const numValue = parseFloat(cleanValue);

    // 2. Logika Tampilan
    if (numValue > 0 || value.startsWith('>')) {
        // POSITIF (Naik) -> Hijau + Panah Atas
        return (
        <div className="flex items-center mt-1 text-green-600 text-xs font-medium bg-green-50 px-2 py-0.5 rounded-full w-fit">
            <ArrowUpRight size={14} className="mr-1" />
            <span>{value} dari bulan lalu</span>
        </div>
        );
    } else if (numValue < 0) {
        // NEGATIF (Turun) -> Merah + Panah Bawah
        return (
        <div className="flex items-center mt-1 text-red-600 text-xs font-medium bg-red-50 px-2 py-0.5 rounded-full w-fit">
            <ArrowDownRight size={14} className="mr-1" />
            <span>{value} dari bulan lalu</span>
        </div>
        );
    } else {
        // NOL (Tetap) -> Abu-abu + Strip
        return (
        <div className="flex items-center mt-1 text-gray-500 text-xs font-medium bg-gray-100 px-2 py-0.5 rounded-full w-fit">
            <Minus size={14} className="mr-1" />
            <span>Sama dengan bulan lalu</span>
        </div>
        );
    }
    };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in-up">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Dokter</h1>
            <p className="text-gray-500">Selamat datang, <span className="font-semibold text-primary">{userName}</span>. Berikut performa Anda.</p>
          </div>
          
          <div className="relative z-10">
            <DatePicker
                selected={selectedDate}
                onChange={(date) => date && setSelectedDate(date)}
                dateFormat="MMMM yyyy"
                showMonthYearPicker
                customInput={<CustomDateInput />}
            />
          </div>
        </div>

        {/* 1. KARTU STATISTIK */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Cashback */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group hover:border-primary transition-all">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Cashback Bulan Ini</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-2">
                            {dashboardData.cashback.this_month}
                        </h3>
                        <GrowthIndicator value={dashboardData.cashback.percentage_growth} />
                    </div>
                    <div className="bg-green-100 p-3 rounded-lg text-primary">
                        <Wallet size={24} />
                    </div>
                </div>
            </div>

            {/* Unpaid Cashback */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 group hover:border-yellow-400 transition-all">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Belum Dicairkan</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-2">
                            {dashboardData.cashback.unpaid_cashback}
                        </h3>
                         <p className="text-xs text-gray-400 mt-1">Saldo tersedia</p>
                    </div>
                    <div className="bg-yellow-100 p-3 rounded-lg text-yellow-600">
                        <ShoppingBag size={24} />
                    </div>
                </div>
            </div>

            {/* Total Order */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 group hover:border-blue-400 transition-all">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Pesanan Bulan ini</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-2">
                            {dashboardData.total_order.this_month}
                        </h3>
                        <p className="flex items-center mt-1 text-blue-700 text-xs font-medium bg-blue-50 px-2 py-0.5 rounded-full w-fit">
                            {dashboardData.total_order.today} Pesanan masuk hari ini
                        </p>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                        <Package size={24} />
                    </div>
                </div>
            </div>

            {/* Visitors */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 group hover:border-purple-400 transition-all">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Pengunjung Link</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-2">
                            {dashboardData.total_referral_link_visitors.this_month}
                        </h3>
                        <GrowthIndicator value={dashboardData.total_referral_link_visitors.percentage_growth} />
                    </div>
                    <div className="bg-purple-100 p-3 rounded-lg text-purple-600">
                        <Users size={24} />
                    </div>
                </div>
            </div>
        </div>

        {/* 2. AREA GRAFIK & REFERRAL LINK */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-800">Tren Cashback Mingguan</h3>
                </div>
                
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorCommission" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#369d66" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#369d66" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12}} 
                                dy={10} 
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12}} 
                                tickFormatter={(val) => `Rp${(val/1000).toFixed(0)}k`} 
                            />
                            <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 3" />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                                formatter={(value: number) => [formatRupiah(value), 'Cashback']}
                                labelFormatter={(label, payload) => {
                                    // Tampilkan nama hari lengkap saat hover
                                    if (payload && payload.length > 0) {
                                        return payload[0].payload.fullName; // "Monday"
                                    }
                                    return label;
                                }}
                            />
                            <Area type="monotone" dataKey="value" stroke="#369d66" strokeWidth={3} fillOpacity={1} fill="url(#colorCommission)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center">
                <div className="bg-green-50 rounded-full w-16 h-16 flex items-center justify-center mb-4 mx-auto">
                    <Link className="text-primary w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 text-center mb-2">Link Referral Anda</h3>
                <p className="text-sm text-gray-500 text-center mb-6">
                    Bagikan link ini untuk mendapatkan komisi.
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 flex items-center gap-2">
                    <input type="text" value={`${baseUrl}?ref=${referralCode}`} readOnly className="bg-transparent flex-1 text-xs text-gray-600 outline-none px-2 truncate font-mono"/>
                    <button onClick={handleCopyLink} className="bg-primary hover:bg-primary-dark text-white p-2 rounded-md transition-colors flex-shrink-0" title="Salin Link">
                        <Copy size={16} />
                    </button>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-100">
                    <h4 className="text-sm font-bold text-gray-800 mb-2">Kode Unik</h4>
                    <div className="flex justify-between items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        <span>Referral Code</span>
                        <span className="font-mono font-bold text-primary">{referralCode}</span>
                    </div>
                </div>
            </div>
        </div>

        {/* 3. TABEL RIWAYAT TRANSAKSI TERBARU */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">5 Transaksi Terakhir</h3>
                <a href="/doctor/transactions" className="text-primary text-sm font-semibold hover:underline">Lihat Semua</a>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-gray-800 font-semibold border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4">No Invoice</th>
                            <th className="px-6 py-4">Tanggal</th>
                            <th className="px-6 py-4">Produk</th>
                            <th className="px-6 py-4">Total</th>
                            <th className="px-6 py-4">Cashback</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {dashboardData.last_order.data.length > 0 ? (
                            dashboardData.last_order.data.map((trx, index) => (
                                <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">{trx.order_number}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{formatDate(trx.date)}</td>
                                    <td className="px-6 py-4 max-w-[200px] truncate" title={trx.products}>
                                        {trx.products}
                                    </td>
                                    <td className="px-6 py-4">{trx.total_price}</td>
                                    <td className="px-6 py-4 font-bold text-primary">{trx.total_cashback}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize
                                            ${['completed', 'paid', 'shipped'].includes(trx.status) ? 'bg-green-100 text-green-700' : 
                                            ['pending', 'waiting_payment'].includes(trx.status) ? 'bg-yellow-100 text-yellow-700' : 
                                            'bg-red-100 text-red-700'}`}>
                                            {trx.status === 'completed' ? 'Selesai' : 
                                            trx.status === 'cancelled' ? 'Batal' : trx.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="text-center py-8 text-gray-400">Belum ada transaksi</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>

    </div>
  );
}