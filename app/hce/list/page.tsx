'use client';

import { useState, useEffect } from 'react';
import {
    Search, Download, Edit, Trash2, Building2, Stethoscope,
    Plus, FileSpreadsheet, Loader2, MoreHorizontal,
    ChevronRight,
    ChevronLeft,
    ArrowLeft,
    QrCode
} from 'lucide-react';
import * as XLSX from 'xlsx'; // Import Library Excel
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api';

// Import Modal Form (Kita pakai ulang yang sudah ada)
import HCIFormModal from '../dashboard/components/HCIFormModal';
import HCPFormModal from '../dashboard/components/HCPFormModal';
import HCPDetailAccessModal from '../dashboard/components/HCPDetailAccessModal';
import Link from 'next/link';

export default function MasterDataPage() {
    const [activeTab, setActiveTab] = useState<'hci' | 'hcp'>('hci');
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // DATA STATE
    const [hcis, setHcis] = useState<any[]>([]);
    const [hcps, setHcps] = useState<any[]>([]);

    // MODAL STATE
    const [showHCIModal, setShowHCIModal] = useState(false);
    const [showHCPModal, setShowHCPModal] = useState(false);
    const [editData, setEditData] = useState<any>(null); // Data yang sedang diedit
    const [showAccessModal, setShowAccessModal] = useState(false);
    const [accessData, setAccessData] = useState<any>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10; //

    // =================================================================
    // 1. FETCH DATA
    // =================================================================
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = Cookies.get('token');
            const formData = new URLSearchParams();
            if (token) formData.append('session_id', token);

            // Fetch HCI
            const resHCI = await apiClient.post('/get-hci', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            if (resHCI.data.status) setHcis(resHCI.data.data);

            // Fetch HCP (Ambil semua HCP dari semua HCI - Logic backend disesuaikan)
            // Disini kita asumsi endpoint get-hcp bisa return all jika tanpa hci_id, 
            // atau kita loop fetch (tapi idealnya backend sediakan endpoint get-all-hcp)
            // Untuk simulasi, kita pakai dummy dulu kalau API belum support get-all
            const resHCP = await apiClient.post('/get-hcp', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            if (resHCP.data.status) setHcps(resHCP.data.data);

        } catch (error) {
            console.error("Fetch Error", error);
            toast.error("Gagal memuat data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, search]);

    useEffect(() => {
        fetchData();
    }, []);

    // =================================================================
    // 2. EXPORT EXCEL FUNCTION
    // =================================================================
    const handleExportExcel = () => {
        let dataToExport: any[] = [];
        let fileName = '';

        if (activeTab === 'hci') {
            // Untuk HCI, kita bisa langsung pakai datanya (atau di-map jika butuh penyesuaian)
            dataToExport = hcis;
            fileName = 'Data_HCI_Fukumi_Medical.xlsx';
        } else {
            // Untuk HCP, kita harus memecah object "data_doctor" agar menjadi kolom terpisah di Excel
            dataToExport = hcps.map((hcp) => {
                // Pisahkan data_doctor dari data utama
                const { data_doctor, ...restData } = hcp;

                return {
                    // Masukkan semua data bawaan HCP
                    ...restData,

                    // Tambahkan kolom baru khusus data dokter (cek jika null pakai '?')
                    "Doctor Username": data_doctor?.username || "-",
                    "Doctor Password": data_doctor?.password || "-",
                    "Referral Code": data_doctor?.referral || "-",
                    "Referral Link": data_doctor?.referral_link || "-"
                };
            });
            fileName = 'Data_HCP_Fukumi_Medical.xlsx';
        }

        if (dataToExport.length === 0) {
            toast.error("Tidak ada data untuk diexport");
            return;
        }

        // 1. Convert JSON yang sudah diratakan (flatten) ke Sheet
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);

        // (Opsional) Lebarkan sedikit kolom agar enak dibaca
        worksheet['!cols'] = [
            { wch: 5 },  // id
            { wch: 10 }, // hce_id
            { wch: 10 }, // hci_id
            { wch: 15 }, // type_hcp
            { wch: 35 }, // name (Lebar untuk nama dokter)
            // ... (dan seterusnya otomatis menyesuaikan)
        ];

        // 2. Buat Workbook baru
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

        // 3. Download File
        XLSX.writeFile(workbook, fileName);
        toast.success(`Berhasil export ${fileName}`);
    };

    // =================================================================
    // 3. DELETE FUNCTION
    // =================================================================
    const handleDelete = async (id: number | string) => {
        if (!confirm("Apakah Anda yakin ingin menghapus data ini?")) return;

        try {
            // Simulasi API Call
            // await apiClient.post('/delete-' + activeTab, { id });

            // Optimistic UI Update
            if (activeTab === 'hci') {
                setHcis(prev => prev.filter(item => item.id !== id));
            } else {
                setHcps(prev => prev.filter(item => item.id !== id));
            }
            toast.success("Data berhasil dihapus");
        } catch (error) {
            toast.error("Gagal menghapus data");
        }
    };

    // =================================================================
    // 4. EDIT FUNCTION
    // =================================================================
    const openEditModal = (item: any) => {
        setEditData(item);
        if (activeTab === 'hci') setShowHCIModal(true);
        else setShowHCPModal(true);
    };

    // =================================================================
    // 4. EDIT / SAVE FUNCTION (UPDATED WITH API)
    // =================================================================
    const handleSaveUpdate = async (updatedData: any) => {
        // Cek apakah ini Edit atau Create Baru (Berdasarkan ada/tidaknya ID)
        // Jika ID undefined/null, berarti Create (Kita skip dulu atau buat logic create terpisah jika ada endpointnya)
        if (!updatedData.id) {
            toast.error("Fitur Tambah Baru belum terhubung API");
            return;
        }

        const toastId = toast.loading("Menyimpan perubahan...");
        const token = Cookies.get('token');

        try {
            if (activeTab === 'hci') {
                // --- LOGIC EDIT HCI ---

                // 1. Susun Payload sesuai Body API HCI
                const payload = {
                    session_id: token,
                    hci_id: updatedData.id,
                    name: updatedData.name,
                    primary_address: updatedData.address,      // Mapping: address -> primary_address
                    postal_code: updatedData.zip_code,         // Mapping: zip_code -> postal_code
                    telephone: updatedData.phone,              // Mapping: phone -> telephone

                    // Konversi String ke Integer
                    patients_general: parseInt(updatedData.patients_general) || 0,
                    patients_internist: parseInt(updatedData.patients_internist) || 0,
                    patients_diabetic: parseInt(updatedData.patients_diabetic) || 0,
                    vip_class: parseInt(updatedData.vip_count) || 0,
                    vvip_class: parseInt(updatedData.vvip_count) || 0,
                    suite_class: parseInt(updatedData.president_suite_count) || 0,

                    // Field Baru
                    segmentation: updatedData.segmentation,
                    type: updatedData.type,
                    sub_type: updatedData.sub_type,
                    type_of_governance: updatedData.type_of_governance,
                    classification: updatedData.classification,
                    primary_city: updatedData.primary_city,
                    remarks: updatedData.remarks
                };

                // 2. Kirim ke API
                const response = await apiClient.post('/edit-hci', payload);

                if (response.data.status) {
                    // 3. Update State Lokal (Optimistic / Real Update)
                    setHcis(prev => prev.map(item =>
                        item.id === updatedData.id ? { ...item, ...payload } : item
                    ));
                    setShowHCIModal(false);
                    toast.success("Data HCI berhasil diperbarui", { id: toastId });
                } else {
                    throw new Error(response.data.message || "Gagal update HCI");
                }

            } else {
                // --- LOGIC EDIT HCP ---

                // 1. Susun Payload sesuai Body API HCP
                const payload = {
                    session_id: token,
                    hcp_id: updatedData.id,
                    type_hcp: updatedData.type_hcp, // Doctor / Non Doctor
                    name: updatedData.name,
                    type: updatedData.type,
                    primary_parent: updatedData.primary_parent,

                    // Perhatikan perbedaan 'specialty' (form) dan 'speciality' (API)
                    speciality_1: updatedData.specialty_1,
                    speciality_2: updatedData.specialty_2,

                    classification: updatedData.classification,
                    segmentation: updatedData.segmentation,
                    primary_city: updatedData.primary_city,
                    primary_address: updatedData.address, // Mapping form address ke API primary_address
                    telephone: updatedData.phone,

                    patients: parseInt(updatedData.patient_count) || 0, // Mapping patient_count ke patients

                    birthdate: updatedData.birthdate,
                    email: updatedData.email,
                    personal_style: updatedData.personal_style
                };

                // 2. Kirim ke API
                const response = await apiClient.post('/edit-hcp', payload);

                if (response.data.status) {
                    // 3. Update State Lokal
                    setHcps(prev => prev.map(item =>
                        item.id === updatedData.id ? {
                            ...item, ...payload,
                            // Mapping balik agar tampilan tabel tidak error (karena tabel baca prop form lama)
                            specialty_1: payload.speciality_1,
                            patient_count: payload.patients
                        } : item
                    ));
                    setShowHCPModal(false);
                    toast.success("Data HCP berhasil diperbarui", { id: toastId });
                } else {
                    throw new Error(response.data.message || "Gagal update HCP");
                }
            }
        } catch (error: any) {
            console.error("Update Error:", error);
            toast.error(error.message || "Terjadi kesalahan saat menyimpan", { id: toastId });
        } finally {
            setEditData(null);
        }
    };

    // =================================================================
    // 5. FILTER LOGIC
    // =================================================================
    const filteredData = (activeTab === 'hci' ? hcis : hcps).filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.primary_city && item.primary_city.toLowerCase().includes(search.toLowerCase()))
    );

    // 2. Hitung Index Data untuk Halaman Ini
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;

    // 3. Potong Data (Slice)
    const paginatedData = filteredData.slice(indexOfFirstItem, indexOfLastItem);

    // 4. Hitung Total Halaman
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    // 5. Fungsi Ganti Halaman
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans">

            {/* MODALS */}
            <HCIFormModal
                isOpen={showHCIModal}
                onClose={() => { setShowHCIModal(false); setEditData(null); }}
                initialName={editData?.name || ''}
                initialData={editData}
                onSubmit={handleSaveUpdate}
            />
            <HCPFormModal
                isOpen={showHCPModal}
                onClose={() => { setShowHCPModal(false); setEditData(null); }}
                initialName={editData?.name || ''}
                initialData={editData}
                onSubmit={handleSaveUpdate}
            />
            <HCPDetailAccessModal
                isOpen={showAccessModal}
                onClose={() => { setShowAccessModal(false); setAccessData(null); }}
                data={accessData}
            />

            <div className="max-w-6xl mx-auto">

                {/* HEADER & TOOLBAR (Tetap sama, saya persingkat agar fokus ke perbaikan) */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">

                    {/* KIRI: Tombol Back + Judul */}
                    <div className="flex items-center gap-4 self-start md:self-auto">
                        <Link href="/hce/dashboard">
                            <button className="p-3 bg-white border border-gray-200 rounded-xl text-gray-500 hover:text-primary hover:border-primary hover:bg-green-50 transition-all shadow-sm">
                                <ArrowLeft size={20} />
                            </button>
                        </Link>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Master List Data</h1>
                            <p className="text-gray-500 text-sm">Kelola daftar Rumah Sakit (HCI) dan Dokter (HCP)</p>
                        </div>
                    </div>

                    {/* KANAN: Tab Switcher (Tetap Sama) */}
                    <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-sm w-full md:w-auto">
                        <button
                            onClick={() => { setActiveTab('hci'); setSearch(''); }}
                            className={`flex-1 md:flex-none justify-center px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'hci' ? 'bg-primary text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            <Building2 size={16} /> Data HCI
                        </button>
                        <button
                            onClick={() => { setActiveTab('hcp'); setSearch(''); }}
                            className={`flex-1 md:flex-none justify-center px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'hcp' ? 'bg-blue-600 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            <Stethoscope size={16} /> Data HCP
                        </button>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row justify-between gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input type="text" placeholder={`Cari nama ${activeTab.toUpperCase()}...`} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <div className="flex gap-2">
                        {/* <button onClick={() => { setEditData(null); activeTab === 'hci' ? setShowHCIModal(true) : setShowHCPModal(true); }} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-bold flex items-center gap-2"><Plus size={18}/> Tambah Baru</button> */}
                        <button onClick={handleExportExcel} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center gap-2"><FileSpreadsheet size={18} /> Export Excel</button>
                    </div>
                </div>

                {/* --- PERBAIKAN UTAMA DI SINI --- */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
                    {isLoading ? (
                        <div className="p-10 text-center text-gray-400 flex-1 flex flex-col items-center justify-center">
                            <Loader2 className="animate-spin mb-2" /> Memuat data...
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 font-bold text-gray-700 w-16">No</th>
                                            <th className="px-6 py-4 font-bold text-gray-700">Nama</th>
                                            <th className="px-6 py-4 font-bold text-gray-700">Alamat / Kota</th>
                                            {activeTab === 'hcp' && <th className="px-6 py-4 font-bold text-gray-700">Spesialisasi</th>}
                                            {activeTab === 'hci' && <th className="px-6 py-4 font-bold text-gray-700">Total Pasien</th>}
                                            <th className="px-6 py-4 font-bold text-gray-700 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {/* PERBAIKAN: Gunakan paginatedData, bukan filteredData */}
                                        {paginatedData.length > 0 ? (
                                            paginatedData.map((item, index) => (
                                                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                                                    {/* Hitung nomor urut berdasarkan halaman */}
                                                    <td className="px-6 py-4 text-gray-500 w-16">{indexOfFirstItem + index + 1}</td>

                                                    <td className="px-6 py-4">
                                                        <p className="font-bold text-gray-800">{item.name}</p>
                                                        {activeTab === 'hcp' && <p className="text-xs text-gray-500">{item.type_hcp}</p>}
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                                                        {activeTab === 'hci' ? item.primary_address : item.primary_city || item.primary_address}
                                                    </td>

                                                    {activeTab === 'hcp' && (
                                                        <td className="px-6 py-4 text-gray-600">
                                                            <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                                                                {item.speciality_1 || '-'}
                                                            </span>
                                                        </td>
                                                    )}

                                                    {activeTab === 'hci' && (
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {(Number(item.patients_general) + Number(item.patients_internist) + Number(item.patients_diabetic)) || 0}
                                                        </td>
                                                    )}

                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2 transition-opacity">
                                                            {activeTab === 'hcp' && item.data_doctor && (
                                                                <button
                                                                    onClick={() => {
                                                                        setAccessData(item);
                                                                        setShowAccessModal(true);
                                                                    }}
                                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-100"
                                                                    title="Lihat QR Code & Akses"
                                                                >
                                                                    <QrCode size={16} />
                                                                </button>
                                                            )}
                                                            <button onClick={() => openEditModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit"><Edit size={16} /></button>
                                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus"><Trash2 size={16} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                                                    Tidak ada data yang cocok.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* PAGINATION CONTROLS */}
                            {filteredData.length > 0 && (
                                <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-white">
                                    <p className="text-xs text-gray-500">
                                        Menampilkan <span className="font-bold">{indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredData.length)}</span> dari {filteredData.length} data
                                    </p>

                                    <div className="flex gap-2 items-center">
                                        <button
                                            onClick={() => paginate(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronLeft size={16} />
                                        </button>

                                        {/* Page Numbers (Simple Logic) */}
                                        <div className="flex gap-1">
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                // Logic agar tombol halaman geser jika > 5
                                                let pageNum = i + 1;
                                                if (totalPages > 5 && currentPage > 3) {
                                                    pageNum = currentPage - 2 + i;
                                                }

                                                // Mencegah render halaman melebihi totalPages
                                                if (pageNum > totalPages) return null;

                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => paginate(pageNum)}
                                                        className={`w-8 h-8 flex items-center justify-center rounded-md text-xs font-bold transition-colors
                                                ${currentPage === pageNum ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                )
                                            })}
                                        </div>

                                        <button
                                            onClick={() => paginate(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className="p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

            </div>
        </div>
    );
}