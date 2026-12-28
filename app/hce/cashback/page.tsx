'use client';

import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import * as XLSX from 'xlsx';
import {
    AlertCircle,
    ArrowDownRight,
    ArrowLeft,
    ArrowUpRight,
    Building2,
    Calendar,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    FileSpreadsheet,
    Loader2,
    Minus,
    Package,
    Search,
    ShoppingBag,
    Stethoscope,
    Wallet,
} from 'lucide-react';
import apiClient from '@/lib/api';

interface OrderItemDetail {
    id: number;
    product_name: string;
    quantity: number;
    price_at_purchase: string | number;
    total_price: string | number;
    cashback: string | number;
}

interface HcpOrder {
    id: number;
    order_number: string;
    customer_name: string;
    date: string;
    created_at: string;
    products: string;
    items: OrderItemDetail[];
    total_price: number;
    total_price_formatted: string;
    grand_total_amount: number;
    grand_total_formatted: string;
    total_cashback: number;
    total_cashback_formatted: string;
    effective_cashback: number;
    effective_cashback_formatted: string;
    status: string;
    payment_status: string;
}

interface HcpCashbackItem {
    hcp_id: number;
    doctor_id: number;
    name: string;
    type_hcp: string | null;
    speciality_1: string | null;
    hci_name: string | null;
    hce_name: string | null;
    hce_territory: string | null;
    referral_code: string | null;
    total_order: number;
    completed_order: number;
    total_cashback: number;
    total_cashback_formatted: string;
    last_month_cashback: number;
    last_month_cashback_formatted: string;
    percentage_growth: string;
    orders: HcpOrder[];
}

interface SummaryData {
    month: string;
    total_hcp: number;
    total_order: number;
    total_completed_order: number;
    total_cashback: number;
    total_cashback_formatted: string;
    last_month_cashback: number;
    last_month_cashback_formatted: string;
    percentage_growth: string;
}

const ORDER_STATUS_META: Record<string, { label: string; badgeClass: string }> = {
    completed: { label: 'Selesai', badgeClass: 'bg-green-100 text-green-700' },
    paid: { label: 'Dibayar', badgeClass: 'bg-green-100 text-green-700' },
    shipped: { label: 'Dikirim', badgeClass: 'bg-blue-100 text-blue-700' },
    processing: { label: 'Diproses', badgeClass: 'bg-blue-100 text-blue-700' },
    pending: { label: 'Pending', badgeClass: 'bg-yellow-100 text-yellow-700' },
    waiting_payment: { label: 'Menunggu Bayar', badgeClass: 'bg-yellow-100 text-yellow-700' },
    waiting_approval: { label: 'Menunggu Konfirmasi', badgeClass: 'bg-yellow-100 text-yellow-700' },
    cancelled: { label: 'Batal', badgeClass: 'bg-red-100 text-red-700' },
    expired: { label: 'Kedaluwarsa', badgeClass: 'bg-red-100 text-red-700' },
};

function GrowthBadge({ value }: { value: string }) {
    const cleanValue = value.replace(/[+%]/g, '');
    const numValue = parseFloat(cleanValue);

    if (numValue > 0 || value.startsWith('>')) {
        return (
            <span className="inline-flex items-center mt-1 text-green-700 text-xs font-medium bg-green-50 px-2 py-0.5 rounded-full">
                <ArrowUpRight size={13} className="mr-1" />
                {value} dari bulan lalu
            </span>
        );
    }
    if (numValue < 0) {
        return (
            <span className="inline-flex items-center mt-1 text-red-700 text-xs font-medium bg-red-50 px-2 py-0.5 rounded-full">
                <ArrowDownRight size={13} className="mr-1" />
                {value} dari bulan lalu
            </span>
        );
    }
    return (
        <span className="inline-flex items-center mt-1 text-gray-600 text-xs font-medium bg-gray-100 px-2 py-0.5 rounded-full">
            <Minus size={13} className="mr-1" />
            Sama dengan bulan lalu
        </span>
    );
}

// eslint-disable-next-line react/display-name
const CustomMonthInput = forwardRef(({ value, onClick }: any, ref: any) => (
    <button
        type="button"
        onClick={onClick}
        ref={ref}
        className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-sm text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30"
    >
        <Calendar size={16} className="text-primary" />
        <span className="font-medium">Bulan: {value}</span>
    </button>
));

export default function HceCashbackPage() {
    const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [hcpList, setHcpList] = useState<HcpCashbackItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [onlyWithOrders, setOnlyWithOrders] = useState(false);
    const [expandedHcpIds, setExpandedHcpIds] = useState<Record<number, boolean>>({});
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const formatApiDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}-01`;
    };

    const formatOrderDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const fetchCashbackData = useCallback(async (dateParam: Date) => {
        setIsLoading(true);
        setError(null);
        try {
            const token = Cookies.get('token');
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login kembali.');
                setIsLoading(false);
                return;
            }

            const formData = new URLSearchParams();
            formData.append('session_id', token);
            formData.append('date', formatApiDate(dateParam));

            const response = await apiClient.post('/hcp-cashback-hce', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            });

            if (response.data?.status === true) {
                const rows: HcpCashbackItem[] = response.data.data || [];
                setSummary(response.data.summary || null);
                setHcpList(rows);
                setExpandedHcpIds({});
                setCurrentPage(1);
            } else {
                setHcpList([]);
                setSummary(null);
                setError(response.data?.message || 'Gagal memuat data cashback HCP.');
            }
        } catch (err: any) {
            console.error('Fetch HCP Cashback Error:', err);
            setError(err.response?.data?.message || 'Terjadi kesalahan saat memuat data cashback HCP.');
            toast.error('Gagal memuat data cashback HCP');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCashbackData(selectedDate);
    }, [selectedDate, fetchCashbackData]);

    const filteredData = useMemo(() => {
        const q = search.trim().toLowerCase();
        return hcpList.filter((item) => {
            if (onlyWithOrders && item.total_order === 0) return false;
            if (!q) return true;
            return (
                item.name.toLowerCase().includes(q) ||
                (item.hci_name && item.hci_name.toLowerCase().includes(q)) ||
                (item.hce_name && item.hce_name.toLowerCase().includes(q)) ||
                (item.speciality_1 && item.speciality_1.toLowerCase().includes(q)) ||
                (item.referral_code && item.referral_code.toLowerCase().includes(q))
            );
        });
    }, [hcpList, search, onlyWithOrders]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, onlyWithOrders]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const paginatedData = filteredData.slice(indexOfFirstItem, indexOfLastItem);

    const toggleExpand = (hcpId: number) => {
        setExpandedHcpIds((prev) => ({
            ...prev,
            [hcpId]: !prev[hcpId],
        }));
    };

    const handleExportExcel = () => {
        if (filteredData.length === 0) {
            toast.error('Tidak ada data untuk diexport');
            return;
        }

        const summaryRows = filteredData.map((hcp, idx) => ({
            No: idx + 1,
            'Nama HCP': hcp.name,
            HCI: hcp.hci_name || '-',
            HCE: hcp.hce_name || '-',
            Spesialisasi: hcp.speciality_1 || '-',
            'Kode Referral': hcp.referral_code || '-',
            'Total Order': hcp.total_order,
            'Order Completed': hcp.completed_order,
            'Total Cashback (Completed)': hcp.total_cashback,
            'Cashback Bulan Lalu': hcp.last_month_cashback,
            Pertumbuhan: hcp.percentage_growth,
        }));

        const orderRows: any[] = [];
        filteredData.forEach((hcp) => {
            hcp.orders.forEach((ord) => {
                orderRows.push({
                    'Nama HCP': hcp.name,
                    HCI: hcp.hci_name || '-',
                    HCE: hcp.hce_name || '-',
                    'Kode Referral': hcp.referral_code || '-',
                    'No Invoice': ord.order_number,
                    Tanggal: ord.date,
                    Customer: ord.customer_name,
                    Produk: ord.products || '-',
                    'Total Belanja': ord.grand_total_amount,
                    'Cashback Order': ord.total_cashback,
                    'Cashback Dihitung': ord.effective_cashback,
                    Status: ord.status,
                });
            });
        });

        const workbook = XLSX.utils.book_new();
        const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
        summarySheet['!cols'] = [
            { wch: 5 },
            { wch: 35 },
            { wch: 30 },
            { wch: 24 },
            { wch: 18 },
            { wch: 14 },
            { wch: 12 },
            { wch: 15 },
            { wch: 24 },
            { wch: 20 },
            { wch: 14 },
        ];
        XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan HCP');

        if (orderRows.length > 0) {
            const ordersSheet = XLSX.utils.json_to_sheet(orderRows);
            ordersSheet['!cols'] = [
                { wch: 30 },
                { wch: 28 },
                { wch: 24 },
                { wch: 14 },
                { wch: 20 },
                { wch: 14 },
                { wch: 22 },
                { wch: 40 },
                { wch: 16 },
                { wch: 16 },
                { wch: 18 },
                { wch: 14 },
            ];
            XLSX.utils.book_append_sheet(workbook, ordersSheet, 'Detail Order');
        }

        const monthKey = summary?.month || formatApiDate(selectedDate).slice(0, 7);
        XLSX.writeFile(workbook, `HCP_Cashback_Order_${monthKey}.xlsx`);
        toast.success('Export Excel berhasil!');
    };

    const hcpWithOrderCount = useMemo(
        () => hcpList.filter((item) => item.total_order > 0).length,
        [hcpList]
    );

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6 font-sans">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* HEADER & MONTH FILTER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/hce/dashboard">
                            <button
                                type="button"
                                aria-label="Kembali ke Dashboard HCE"
                                className="p-3 bg-white border border-gray-200 rounded-xl text-gray-600 hover:text-primary hover:border-primary hover:bg-green-50 transition-all shadow-sm"
                            >
                                <ArrowLeft size={20} />
                            </button>
                        </Link>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-gray-800">HCP Cashback &amp; Order</h1>
                            <p className="text-gray-500 text-xs md:text-sm">
                                Ringkasan total cashback, jumlah order, dan daftar order referral dokter per bulan
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <div className="relative z-20">
                            <DatePicker
                                selected={selectedDate}
                                onChange={(date: Date | null) => date && setSelectedDate(date)}
                                dateFormat="MMMM yyyy"
                                showMonthYearPicker
                                customInput={<CustomMonthInput />}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleExportExcel}
                            disabled={isLoading || filteredData.length === 0}
                            className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
                        >
                            <FileSpreadsheet size={18} /> Export Excel
                        </button>
                    </div>
                </div>

                {/* SUMMARY CARDS */}
                {summary && !error && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Total Cashback Bulan Ini
                                </p>
                                <h2 className="text-2xl font-bold text-gray-800 mt-1.5">
                                    {summary.total_cashback_formatted}
                                </h2>
                                <GrowthBadge value={summary.percentage_growth} />
                                <p className="text-[11px] text-gray-400 mt-1.5">
                                    Dihitung dari order berstatus completed
                                </p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-lg text-primary shrink-0">
                                <Wallet size={22} />
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Total Order Referral
                                </p>
                                <h2 className="text-2xl font-bold text-gray-800 mt-1.5">
                                    {summary.total_order}
                                </h2>
                                <span className="inline-flex items-center mt-1 text-blue-700 text-xs font-medium bg-blue-50 px-2 py-0.5 rounded-full">
                                    {summary.total_completed_order} order completed
                                </span>
                                <p className="text-[11px] text-gray-400 mt-1.5">
                                    Seluruh order masuk pada bulan terpilih
                                </p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-lg text-blue-600 shrink-0">
                                <Package size={22} />
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    HCP Terdaftar Referral
                                </p>
                                <h2 className="text-2xl font-bold text-gray-800 mt-1.5">
                                    {summary.total_hcp}
                                </h2>
                                <span className="inline-flex items-center mt-1 text-gray-700 text-xs font-medium bg-gray-100 px-2 py-0.5 rounded-full">
                                    {hcpWithOrderCount} HCP ada order bulan ini
                                </span>
                                <p className="text-[11px] text-gray-400 mt-1.5">
                                    Dokter aktif dengan kode referral
                                </p>
                            </div>
                            <div className="bg-emerald-100 p-3 rounded-lg text-emerald-700 shrink-0">
                                <Stethoscope size={22} />
                            </div>
                        </div>
                    </div>
                )}

                {/* FILTER & SEARCH BAR */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between gap-3 items-stretch md:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Cari nama HCP, HCI, HCE, spesialisasi, atau kode referral..."
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setOnlyWithOrders((prev) => !prev)}
                            className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold border transition-colors flex items-center gap-2 ${
                                onlyWithOrders
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            <ShoppingBag size={16} />
                            {onlyWithOrders ? 'Menampilkan HCP Ada Order' : 'Hanya HCP Ada Order'}
                        </button>
                    </div>
                </div>

                {/* MAIN LIST / TABLE */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[420px] flex flex-col">
                    {isLoading ? (
                        <div className="flex-1 py-16 flex flex-col items-center justify-center text-gray-500">
                            <Loader2 className="animate-spin text-primary mb-3" size={32} />
                            <p className="text-sm font-medium">Memuat data cashback &amp; order HCP...</p>
                        </div>
                    ) : error ? (
                        <div className="flex-1 py-16 px-6 flex flex-col items-center justify-center text-center">
                            <div className="bg-red-50 p-3 rounded-full mb-3">
                                <AlertCircle className="text-red-500" size={28} />
                            </div>
                            <h3 className="text-base font-bold text-gray-800">Gagal Memuat Data</h3>
                            <p className="text-sm text-gray-500 mt-1 mb-4 max-w-md">{error}</p>
                            <button
                                type="button"
                                onClick={() => fetchCashbackData(selectedDate)}
                                className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold transition-colors"
                            >
                                Coba Lagi
                            </button>
                        </div>
                    ) : paginatedData.length === 0 ? (
                        <div className="flex-1 py-16 px-6 flex flex-col items-center justify-center text-center">
                            <div className="bg-gray-100 p-3 rounded-full mb-3 text-gray-400">
                                <Stethoscope size={26} />
                            </div>
                            <h3 className="text-base font-bold text-gray-700">
                                {hcpList.length === 0
                                    ? 'Belum Ada HCP Terdaftar Referral'
                                    : 'Tidak Ada Data yang Cocok'}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1 max-w-md">
                                {hcpList.length === 0
                                    ? 'Daftarkan HCP ke Fukumi Medical Program saat mencatat visit agar muncul di laporan ini.'
                                    : 'Ubah kata kunci pencarian, nonaktifkan filter order, atau pilih bulan lain.'}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100 flex-1">
                                {paginatedData.map((hcp) => {
                                    const isExpanded = !!expandedHcpIds[hcp.hcp_id];
                                    return (
                                        <div key={hcp.hcp_id} className="transition-colors">
                                            {/* HCP ROW SUMMARY */}
                                            <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/70">
                                                <div className="space-y-1 min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="font-bold text-gray-800 text-sm md:text-base">
                                                            {hcp.name}
                                                        </h3>
                                                        {hcp.referral_code && (
                                                            <span className="text-[11px] font-mono font-bold bg-green-50 text-primary border border-green-200 px-2 py-0.5 rounded">
                                                                {hcp.referral_code}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Building2 size={13} className="text-gray-400" />
                                                            {hcp.hci_name || '-'}
                                                        </span>
                                                        <span>
                                                            {hcp.type_hcp || 'HCP'}
                                                            {hcp.speciality_1 ? ` • ${hcp.speciality_1}` : ''}
                                                        </span>
                                                        {hcp.hce_name && (
                                                            <span className="text-gray-400">
                                                                HCE: {hcp.hce_name}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* METRICS + TOGGLE */}
                                                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-4 md:gap-6">
                                                    <div className="text-left md:text-right">
                                                        <p className="text-[11px] text-gray-500 font-medium">Total Order</p>
                                                        <p className="text-sm md:text-base font-bold text-gray-800">
                                                            {hcp.total_order}
                                                            <span className="text-xs font-normal text-gray-500 ml-1">
                                                                ({hcp.completed_order} selesai)
                                                            </span>
                                                        </p>
                                                    </div>

                                                    <div className="text-left md:text-right min-w-[130px]">
                                                        <p className="text-[11px] text-gray-500 font-medium">Total Cashback</p>
                                                        <p className="text-sm md:text-base font-bold text-primary">
                                                            {hcp.total_cashback_formatted}
                                                        </p>
                                                        <p className="text-[11px] text-gray-400">
                                                            {hcp.percentage_growth} vs bln lalu
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleExpand(hcp.hcp_id)}
                                                        aria-expanded={isExpanded}
                                                        className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 shrink-0 ${
                                                            isExpanded
                                                                ? 'bg-primary text-white border-primary'
                                                                : 'bg-white text-gray-700 border-gray-200 hover:border-primary hover:text-primary'
                                                        }`}
                                                    >
                                                        <span>List Order ({hcp.orders.length})</span>
                                                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* EXPANDABLE ORDERS LIST */}
                                            {isExpanded && (
                                                <div className="bg-gray-50/90 border-t border-gray-100 px-4 md:px-6 py-4">
                                                    {hcp.orders.length === 0 ? (
                                                        <p className="text-xs text-gray-500 py-2">
                                                            Belum ada order masuk dari kode referral {hcp.referral_code || 'dokter ini'} pada bulan terpilih.
                                                        </p>
                                                    ) : (
                                                        <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
                                                            <table className="w-full text-left text-xs md:text-sm">
                                                                <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200 text-xs uppercase">
                                                                    <tr>
                                                                        <th className="px-4 py-3">No Invoice</th>
                                                                        <th className="px-4 py-3">Tanggal</th>
                                                                        <th className="px-4 py-3">Customer</th>
                                                                        <th className="px-4 py-3">Produk</th>
                                                                        <th className="px-4 py-3">Total Belanja</th>
                                                                        <th className="px-4 py-3">Cashback</th>
                                                                        <th className="px-4 py-3">Status</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-gray-100">
                                                                    {hcp.orders.map((order) => {
                                                                        const statusMeta = ORDER_STATUS_META[order.status] || {
                                                                            label: order.status,
                                                                            badgeClass: 'bg-gray-100 text-gray-700',
                                                                        };
                                                                        const isCompleted = order.status === 'completed';

                                                                        return (
                                                                            <tr key={order.id} className="hover:bg-gray-50/60">
                                                                                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                                                                                    {order.order_number}
                                                                                </td>
                                                                                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                                                                    {formatOrderDate(order.date)}
                                                                                </td>
                                                                                <td className="px-4 py-3 text-gray-700">
                                                                                    {order.customer_name}
                                                                                </td>
                                                                                <td className="px-4 py-3 text-gray-600 max-w-xs">
                                                                                    {order.items.length > 0 ? (
                                                                                        <ul className="space-y-0.5 text-xs">
                                                                                            {order.items.map((item) => (
                                                                                                <li key={item.id}>
                                                                                                    {item.product_name}{' '}
                                                                                                    <span className="text-gray-400">
                                                                                                        (x{item.quantity})
                                                                                                    </span>
                                                                                                </li>
                                                                                            ))}
                                                                                        </ul>
                                                                                    ) : (
                                                                                        order.products || '-'
                                                                                    )}
                                                                                </td>
                                                                                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                                                                                    {order.grand_total_formatted}
                                                                                </td>
                                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                                    <span
                                                                                        className={`font-bold ${
                                                                                            isCompleted ? 'text-primary' : 'text-gray-400 line-through'
                                                                                        }`}
                                                                                    >
                                                                                        {order.total_cashback_formatted}
                                                                                    </span>
                                                                                    {!isCompleted && (
                                                                                        <span className="block text-[10px] text-gray-400">
                                                                                            Belum completed
                                                                                        </span>
                                                                                    )}
                                                                                </td>
                                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                                    <span
                                                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${statusMeta.badgeClass}`}
                                                                                    >
                                                                                        {statusMeta.label}
                                                                                    </span>
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* PAGINATION */}
                            <div className="border-t border-gray-100 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
                                <p className="text-xs text-gray-500">
                                    Menampilkan{' '}
                                    <span className="font-bold">
                                        {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredData.length)}
                                    </span>{' '}
                                    dari {filteredData.length} HCP
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        aria-label="Halaman sebelumnya"
                                        className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>

                                    <span className="text-xs font-semibold text-gray-600 px-2">
                                        Halaman {currentPage} / {Math.max(1, totalPages)}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={currentPage >= totalPages}
                                        aria-label="Halaman berikutnya"
                                        className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
