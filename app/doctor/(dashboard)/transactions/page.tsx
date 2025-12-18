'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  Download,
  Calendar as CalendarIcon, // Ganti nama icon agar tidak bentrok
  ChevronLeft, 
  ChevronRight,
  Loader2,
  AlertCircle,
  X
} from 'lucide-react';
import apiClient from '@/lib/api'; 
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

import * as XLSX from 'xlsx';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; // Import CSS-nya

// --- Definisi Tipe Data ---
interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  total_price: string;
  price_at_purchase : string;
}

interface TransactionData {
  id: number;
  order_number: string;
  customer_name: string;
  created_at: string;
  grand_total_amount: string;
  subtotal_amount: string;
  order_status: string;
  payment_status: string;
  total_cashback: string;
  items: OrderItem[];
}

export default function DoctorTransactionsPage() {
  const router = useRouter();

  // State Data
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // --- 2. STATE DATE RANGE (Array: [Start, End]) ---
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return [firstDayOfMonth, now]; // [Start, End]
  });
  const [startDate, endDate] = dateRange;

  // State Filter UI (Lokal)
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Helper: Convert JS Date to YYYY-MM-DD for API
  const formatDateForAPI = (date: Date | null) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchTransactions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const sessionId = Cookies.get('token');
      
      if (!sessionId) {
        toast.error("Sesi habis, silakan login kembali.");
        router.push('/doctor/login');
        return;
      }

      const formData = new URLSearchParams();
      formData.append('session_id', sessionId);
      
      // --- 3. LOGIKA KIRIM TANGGAL KE API ---
      // Hanya kirim jika tanggal sudah dipilih
      if (startDate) formData.append('date_start', formatDateForAPI(startDate));
      if (endDate) formData.append('date_end', formatDateForAPI(endDate));
      
      const response = await apiClient.post('/get-order', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      if (response.data && response.data.status === true) {
        setTransactions(response.data.data);
        setCurrentPage(1); 
      } else {
        setTransactions([]);
        if(response.data.message) setError(response.data.message);
      }

    } catch (err: any) {
      console.error("Fetch Error:", err);
      if (err.response && err.response.status === 422) {
        toast.error("Sesi Anda telah berakhir. Silakan login kembali.");
        Cookies.remove('token');
        Cookies.remove('user_role');
        router.push('/doctor/login');
        return;
      }
      setError(err.response?.data?.message || "Gagal memuat data transaksi.");
      toast.error("Terjadi kesalahan saat memuat data.");
    } finally {
      setIsLoading(false);
    }
  };

   

  // ... (Helper formatRupiah, formatDate, calculateCommission TETAP SAMA) ...
  const formatRupiah = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  const calculateCommission = (subtotal: string) => {
    return parseFloat(subtotal) * 0.1; 
  };

  // ... (Filtering & Pagination Logic TETAP SAMA) ...
  const filteredData = transactions.filter((trx) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = trx.order_number.toLowerCase().includes(term) || trx.customer_name.toLowerCase().includes(term);
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      if (statusFilter === 'paid') matchesStatus = ['completed', 'shipped'].includes(trx.order_status);
      else if (statusFilter === 'pending') matchesStatus = ['pending', 'waiting_payment', 'waiting_approval'].includes(trx.order_status);
      else if (statusFilter === 'cancelled') matchesStatus = ['cancelled', 'expired'].includes(trx.order_status);
    }
    return matchesSearch && matchesStatus;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const handlePageChange = (pageNumber: number) => setCurrentPage(pageNumber);

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast.error("Tidak ada data untuk diexport.");
      return;
    }

    setIsExporting(true);

    try {
      // a. Mapping data agar formatnya rapi di Excel
      const dataToExport = filteredData.map(trx => {
        // Gabungkan item jadi satu string: "Beras (x1), Mie (x2)"
        const itemsString = trx.items.map(i => `${i.product_name} (x${i.quantity}) - ${i.price_at_purchase}`).join(', ');
        // const commission = calculateCommission(trx.subtotal_amount);
        const commission = trx.total_cashback;

        return {
          'No Invoice': trx.order_number,
          'Tanggal': formatDate(trx.created_at),
          'Nama Pasien': trx.customer_name,
          'Daftar Produk': itemsString,
          'Total Belanja': parseFloat(trx.grand_total_amount), // Biarkan number agar bisa disum di excel
          'Cashback': commission,
          'Status': trx.order_status.toUpperCase(),
        };
      });

      // b. Buat Worksheet & Workbook
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Riwayat Transaksi");

      // c. Atur lebar kolom (Opsional, agar rapi)
      const wscols = [
        { wch: 20 }, // Invoice
        { wch: 20 }, // Tanggal
        { wch: 25 }, // Nama
        { wch: 50 }, // Produk
        { wch: 15 }, // Total
        { wch: 15 }, // Komisi
        { wch: 15 }, // Status
      ];
      worksheet['!cols'] = wscols;

      // d. Download File
      const fileName = `Laporan_Transaksi_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      toast.success("Laporan berhasil diunduh!");

    } catch (error) {
      console.error("Export Error:", error);
      toast.error("Gagal mengexport excel.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Riwayat Transaksi</h1>
          <p className="text-gray-500 text-sm">Pantau pesanan dari pasien referral Anda.</p>
        </div>

        <button 
          onClick={handleExportExcel}
          disabled={isLoading || isExporting || filteredData.length === 0}
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border shadow-sm text-sm text-gray-6"
        >
          {isExporting ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
          Export Excel (.xlsx)
        </button>
      </div>

      {/* FILTER SECTION */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        
        {/* Search (4 Kolom) */}
        <div className="md:col-span-3 relative">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Pencarian</label>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="No Invoice / Nama Pasien..." 
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none transition-all text-sm"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1); 
                    }}
                />
            </div>
        </div>

        {/* --- 4. DATE RANGE PICKER (5 Kolom) --- */}
        <div className="md:col-span-4 relative z-10"> {/* z-10 agar kalender muncul di atas */}
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Rentang Tanggal</label>
            <div className="relative w-full">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10">
                    <CalendarIcon size={18} />
                </div>
                <DatePicker
                    selectsRange={true}
                    startDate={startDate}
                    endDate={endDate}
                    onChange={(update) => {
                        setDateRange(update);
                    }}
                    isClearable={true}
                    placeholderText="Pilih Tanggal"
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none text-sm text-gray-600 cursor-pointer"
                    wrapperClassName="w-full" // Agar input full width
                    dateFormat="dd/MM/yyyy"
                />
            </div>
        </div>

        <div className="md:col-span-2 relative">
           <label className="text-xs font-semibold text-gray-500 mb-1 block">Status</label>
           <div className="relative">
             <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
             <select 
                className="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none appearance-none bg-white cursor-pointer text-sm"
                value={statusFilter}
                onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                }}
             >
                <option value="all">Semua</option>
                <option value="paid">Selesai (Paid)</option>
                <option value="pending">Menunggu</option>
                <option value="cancelled">Batal</option>
             </select>
             {/* Panah Dropdown Custom */}
             <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <ChevronRight className="rotate-90" size={14} />
             </div>
           </div>
        </div>

        {/* Action Buttons (3 Kolom) */}
        <div className="md:col-span-3 flex gap-2">
             <button 
                onClick={fetchTransactions}
                disabled={isLoading}
                className="flex-1 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:bg-gray-300 flex justify-center items-center gap-2"
            >
                {isLoading ? <Loader2 className="animate-spin" size={16}/> : <Filter size={16} />}
                Filter
            </button>
            {(startDate || endDate) && (
                <button 
                    onClick={() => {
                        setDateRange([null, null]); // Reset DatePicker
                    }}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
                    title="Reset Tanggal"
                >
                    <X size={18} />
                </button>
            )}
        </div>
      </div>

      {/* TABLE DATA (Sama seperti sebelumnya, hanya copy paste bagian bawah) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px] relative flex flex-col">
        
        {/* Loading Overlay */}
        {isLoading && (
            <div className="absolute inset-0 bg-white/80 z-20 flex items-center justify-center flex-col gap-2">
                <Loader2 className="animate-spin text-primary" size={32} />
                <p className="text-sm text-gray-500">Memuat data transaksi...</p>
            </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
                <div className="bg-red-50 p-3 rounded-full mb-3">
                    <AlertCircle className="text-red-500" size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Gagal Memuat Data</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button onClick={fetchTransactions} className="text-primary hover:underline font-medium">Coba Lagi</button>
            </div>
        )}

        {/* Table Content */}
        {!isLoading && !error && (
            <>
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                            <th className="px-6 py-4">No Invoice</th>
                            <th className="px-6 py-4">Tanggal</th>
                            <th className="px-6 py-4">Pasien</th>
                            <th className="px-6 py-4">Item</th>
                            <th className="px-6 py-4">Total Belanja</th>
                            <th className="px-6 py-4">Cashback</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                        {currentItems.length > 0 ? (
                            currentItems.map((trx) => (
                            <tr key={trx.id} className="hover:bg-gray-50 transition-colors group">
                                <td className="px-6 py-4 font-medium text-gray-900">{trx.order_number}</td>
                                <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                                    {formatDate(trx.created_at)}
                                </td>
                                <td className="px-6 py-4 text-gray-700 font-medium">
                                    {trx.customer_name}
                                </td>
                                <td className="px-6 py-4 text-gray-600 text-xs max-w-[200px]">
                                    {trx.items.length > 0 ? (
                                        <ul className="list-disc">
                                            {trx.items.map(item => (
                                                <li key={item.id}>
                                                    {item.product_name} <span className="text-gray-400">(x{item.quantity}) -  {formatRupiah(item.price_at_purchase)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : '-'}
                                </td>
                                <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                                    {formatRupiah(trx.grand_total_amount)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-primary">
                                            {formatRupiah(trx.total_cashback)}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize
                                    ${['completed', 'shipped', 'paid'].includes(trx.order_status) ? 'bg-green-100 text-green-700' : 
                                        ['pending', 'waiting_payment', 'waiting_approval'].includes(trx.order_status) ? 'bg-yellow-100 text-yellow-700' : 
                                        'bg-red-100 text-red-700'}`}>
                                    {trx.order_status === 'completed' ? 'Selesai' : 
                                    trx.order_status === 'shipped' ? 'Dikirim' :
                                    trx.order_status === 'pending' ? 'Pending' :
                                    trx.order_status === 'cancelled' ? 'Batal' : trx.order_status}
                                    </span>
                                </td>
                            </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                    <p>Tidak ada transaksi ditemukan.</p>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION CONTROLS */}
                {filteredData.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                            Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredData.length)} dari {filteredData.length} data
                        </span>
                        
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft size={16}/>
                            </button>
                            
                            <div className="flex gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => handlePageChange(page)}
                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                                            ${currentPage === page 
                                                ? 'bg-primary text-white' 
                                                : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-600'}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>

                            <button 
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-2 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight size={16}/>
                            </button>
                        </div>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
}