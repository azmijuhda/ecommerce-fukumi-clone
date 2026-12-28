'use client';

import { useEffect, useState } from 'react';
import {
    Plus, Search, Building2, Stethoscope,
    Send, History, Check, QrCode, Loader2,
    Calendar,
    MapPin,
    ChevronLeft, ChevronRight,
    User,
    LogOut,
    Database,
    ArrowRight,
    FileSpreadsheet,
    Briefcase,
    Globe,
    Users,
    LayoutGrid,
    Mail,
    ChevronDown,
    X,
    Edit,
    UserRound,
    Wallet
} from 'lucide-react';
import * as XLSX from 'xlsx-js-style';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie'; // Import Cookies
import apiClient from '@/lib/api'; // Pastikan path ini sesuai dengan helper API Anda

// Import Data & Components
import { HCIData, HCPData, UserProfile, VisitHistory } from "./types";
import HCIFormModal from './components/HCIFormModal';
import HCPFormModal from './components/HCPFormModal';
import RegistrationSuccessModal from './components/RegistrationSuccessModal';
import { useRouter } from 'next/navigation'; // Import useRouter
import Link from 'next/link';

// --- STYLE CONSTANTS (OPSI 2: THE REACT WAY) ---
// Kita definisikan style di sini agar tidak error di globals.css
const LABEL_STYLE = "block text-xs font-bold text-gray-700 mb-1";
const INPUT_STYLE = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20";

export default function HCEDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');

    // DATA STATE
    const [hcis, setHcis] = useState<HCIData[]>([]);
    const [hcps, setHcps] = useState<HCPData[]>([]);
    const [historyData, setHistoryData] = useState<VisitHistory[]>([]);


    const [isLoadingHCI, setIsLoadingHCI] = useState(false);
    const [isLoadingHCP, setIsLoadingHCP] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);

    // STATE SELECTION
    const [selectedHCI, setSelectedHCI] = useState<any>(null);
    const [selectedHCP, setSelectedHCP] = useState<any>(null);

    // STATE DROPDOWN
    const [showHCIDropdown, setShowHCIDropdown] = useState(false);
    const [showHCPDropdown, setShowHCPDropdown] = useState(false);

    // STATE SEARCH
    const [hciSearch, setHciSearch] = useState('');
    const [hcpSearch, setHcpSearch] = useState('');

    // STATE MODALS
    const [showHCIModal, setShowHCIModal] = useState(false);
    const [showHCPModal, setShowHCPModal] = useState(false);

    // STATE EDIT VISIT
    const [showEditVisitModal, setShowEditVisitModal] = useState(false);
    const [editingVisit, setEditingVisit] = useState<any>(null);
    const [editForm, setEditForm] = useState({ insight: '', next_plan: '' });
    const [isUpdatingVisit, setIsUpdatingVisit] = useState(false);

    // FORM INPUTS
    const [insight, setInsight] = useState('');
    const [nextPlan, setNextPlan] = useState('');
    const [isJoinProgram, setIsJoinProgram] = useState(false);

    // SUBMISSION STATE
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [registeredData, setRegisteredData] = useState<any>(null);

    const [showProfile, setShowProfile] = useState(false);

    // HISTORY STATE

    const getFormattedDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    const [historySearch, setHistorySearch] = useState('');
    const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
    const [endDate, setEndDate] = useState(getFormattedDate(today));
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [user, setUser] = useState<UserProfile | null>(null);

    useEffect(() => {
        // A. Load User Profile dari Cookie
        const userCookie = Cookies.get('hce_profile');
        if (userCookie) {
            try {
                setUser(JSON.parse(userCookie));
            } catch (e) {
                console.error("Gagal load profile", e);
            }
        }

        // B. Fetch HCIs (Kode fetch yang lama pindah kesini atau tetap dipisah tidak masalah)
        const fetchHCIs = async () => {
            // ... (Kode fetch HCI tetap sama) ...
        };
        fetchHCIs();
    }, []);

    // =================================================================
    // 1. FETCH LIST HCI (ON MOUNT)
    // =================================================================
    useEffect(() => {
        const fetchHCIs = async () => {
            setIsLoadingHCI(true);
            try {
                const token = Cookies.get('token');
                const formData = new URLSearchParams();
                if (token) formData.append('session_id', token);

                const response = await apiClient.post('/get-hci', formData, {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });

                if (response.data.status) {
                    setHcis(response.data.data);
                }
            } catch (error) {
                console.error("Gagal memuat list HCI", error);
            } finally {
                setIsLoadingHCI(false);
            }
        };
        fetchHCIs();
    }, []);

    useEffect(() => {
        if (activeTab === 'history') {
            const fetchHistory = async () => {
                setIsLoadingHistory(true);
                try {
                    const token = Cookies.get('token');
                    const formData = new URLSearchParams();
                    if (token) formData.append('session_id', token);
                    if (startDate) formData.append('start_date', startDate);
                    if (endDate) formData.append('end_date', endDate);

                    const response = await apiClient.post('/history-visit-hce', formData,
                        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
                    );

                    if (response.data.status) {
                        setHistoryData(response.data.data);
                    } else {
                        setHistoryData([]);
                    }
                } catch (error) {
                    console.error("Gagal load History", error);
                    // toast.error("Gagal memuat riwayat kunjungan");
                } finally {
                    setIsLoadingHistory(false);
                }
            };

            fetchHistory();
        }
    }, [activeTab, startDate, endDate]);

    const handleSelectHCI = async (hci: HCIData) => {
        setSelectedHCI(hci);
        setHciSearch(''); // Clear search
        setSelectedHCP(null); // Reset HCP selection
        setHcps([]); // Reset list HCP

        // Jika HCI Baru (belum ada di DB), tidak perlu fetch API HCP
        if (hci.isNew) return;

        setIsLoadingHCP(true);
        try {
            const token = Cookies.get('token');
            const formData = new URLSearchParams();
            if (token) formData.append('session_id', token);
            formData.append('hci_id', String(hci.id));

            const response = await apiClient.post('/get-hcp', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            if (response.data.status) {
                setHcps(response.data.data);
            }
        } catch (error) {
            console.error("Gagal memuat list HCP", error);
            toast.error("Gagal mengambil data dokter");
        } finally {
            setIsLoadingHCP(false);
        }
    };

    // =================================================================
    // 3. HANDLE SAVE NEW DATA (FROM MODAL)
    // =================================================================
    const handleSaveHCI = (newData: any) => {
        // Mapping dari Form Modal ke Structure HCIData
        const newHCIObj: HCIData = {
            id: "new", // Penanda ID kosong
            isNew: true,
            name: newData.name,
            primary_address: newData.address,
            postal_code: newData.zip_code,
            telephone: newData.phone,
            patients_general: newData.patients_general || 0,
            patients_internist: newData.patients_internist || 0,
            patients_diabetic: newData.patients_diabetic || 0,
            vip_class: newData.vip_count || 0,
            vvip_class: newData.vvip_count || 0,
            suite_class: newData.president_suite_count || 0,
            segmentation: newData.segmentation || '',
            type: newData.type || '',
            sub_type: newData.sub_type || '',
            type_of_governance: newData.type_of_governance || '',
            classification: newData.classification || '',
            primary_city: newData.primary_city || '',
            remarks: newData.remarks || '',
            hce_name: null,
            hce_territory: null,
            hce_position: null,
            hce_reporting: null,
            hce_region: null,
            hce_area: null,
        };

        setHcis(prev => [...prev, newHCIObj]);
        handleSelectHCI(newHCIObj); // Otomatis pilih
        setShowHCIModal(false);
        setHciSearch('');
        toast.success("HCI Baru disiapkan (Belum disimpan ke server)");
    };

    const handleSaveHCP = (newData: any) => {
        // Mapping dari Form Modal ke Structure HCPData
        const newHCPObj: HCPData = {
            id: "new",
            isNew: true,
            hci_id: selectedHCI?.id as number,
            name: newData.name,
            type: newData.type,
            type_hcp: newData.type_hcp,
            primary_parent: newData.primary_parent,
            speciality_1: newData.specialty_1,
            speciality_2: newData.specialty_2,
            classification: newData.classification,
            segmentation: newData.segmentation,
            patients: newData.patient_count || 0,
            primary_city: newData.primary_city,
            primary_address: newData.address,
            hce_name: null,
            hce_territory: null,
            hce_position: null,
            hce_reporting: null,
            hce_region: null,
            hce_area: null,
            telephone: newData.phone
        };

        setHcps(prev => [...prev, newHCPObj]);
        setSelectedHCP(newHCPObj);
        setShowHCPModal(false);
        setHcpSearch('');
        toast.success("HCP Baru disiapkan");
    };

    // FUNGSI: Buka Modal Edit
    const openEditVisitModal = (item: any) => {
        setEditingVisit(item);
        setEditForm({
            insight: item.insight || '',
            next_plan: item.next_plan || ''
        });
        setShowEditVisitModal(true);
    };

    // FUNGSI: Simpan Perubahan (API Call)
    const handleUpdateVisit = () => {
        setIsUpdatingVisit(true);

        // Ambil GPS saat ini (untuk update location history pengeditan)
        if (!navigator.geolocation) {
            toast.error("Browser tidak support GPS");
            setIsUpdatingVisit(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(async (position) => {
            try {
                const token = Cookies.get('token');
                const { latitude, longitude } = position.coords;

                // 1. Siapkan Payload
                const payload = {
                    session_id: token,
                    visit_id: editingVisit.id,
                    insight: editForm.insight,
                    next_plan: editForm.next_plan,
                    latitude: latitude.toString(),
                    longitude: longitude.toString()
                };

                // 2. Call API
                const response = await apiClient.post('/edit-visit-hce', payload);

                if (response.data.status) {
                    toast.success("Data visit berhasil diperbarui!");

                    // 3. Update State Lokal (Agar data berubah tanpa refresh halaman)
                    setHistoryData(prev => prev.map(item =>
                        item.id === editingVisit.id
                            ? { ...item, insight: editForm.insight, next_plan: editForm.next_plan }
                            : item
                    ));

                    setShowEditVisitModal(false);
                } else {
                    toast.error(response.data.message || "Gagal update visit");
                }

            } catch (error) {
                console.error("Update Error:", error);
                toast.error("Terjadi kesalahan server");
            } finally {
                setIsUpdatingVisit(false);
            }
        }, () => {
            setIsUpdatingVisit(false);
            toast.error("Gagal mendapatkan lokasi GPS. Pastikan GPS aktif.");
        });
    };

    const filteredHistory = historyData.filter(item => {
        const searchLower = historySearch.toLowerCase();
        return (
            item.hcp.name.toLowerCase().includes(searchLower) ||
            item.hci.name.toLowerCase().includes(searchLower) ||
            item.insight.toLowerCase().includes(searchLower)
        );
    });

    // --- LOGIC PAGINATION ---
    const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentHistoryItems = filteredHistory.slice(indexOfFirstItem, indexOfLastItem);
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    const handleReset = () => {
        setSelectedHCI(null);
        setSelectedHCP(null);
        setHciSearch('');
        setHcpSearch('');
        setInsight('');
        setNextPlan('');
        setIsJoinProgram(false);
        setHcps([]);
    };

    const getGeoLocation = (): Promise<{ lat: string; lng: string }> => {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                resolve({ lat: "0", lng: "0" });
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (pos) => resolve({
                    lat: pos.coords.latitude.toString(),
                    lng: pos.coords.longitude.toString()
                }),
                (err) => {
                    console.error("GPS Error", err);
                    resolve({ lat: "0", lng: "0" }); // Default jika gagal
                }
            );
        });
    };

    const handleSubmitReport = async () => {
        if (!selectedHCI || !selectedHCP) return;

        setIsSubmitting(true);

        try {
            const token = Cookies.get('token') || '';
            const location = await getGeoLocation();

            // Construct Payload
            const payload = {
                session_id: token,
                create_qrcode: isJoinProgram ? 'y' : 'n',

                // HCI Data
                hci_id: selectedHCI.isNew ? "" : selectedHCI.id,
                hci: {
                    name: selectedHCI.name,
                    primary_address: selectedHCI.primary_address || "",
                    postal_code: selectedHCI.postal_code || "",
                    patients_general: selectedHCI.patients_general,
                    patients_internist: selectedHCI.patients_internist,
                    patients_diabetic: selectedHCI.patients_diabetic,
                    telephone: selectedHCI.telephone || "",
                    vip_class: selectedHCI.vip_class,
                    vvip_class: selectedHCI.vvip_class,
                    suite_class: selectedHCI.suite_class
                },

                // HCP Data
                hcp_id: selectedHCP.isNew ? "" : selectedHCP.id,
                hcp: {
                    type_hcp: selectedHCP.type_hcp,
                    name: selectedHCP.name,
                    type: selectedHCP.type,
                    primary_parent: selectedHCP.primary_parent,
                    speciality_1: selectedHCP.speciality_1 || "",
                    speciality_2: selectedHCP.speciality_2 || "",
                    classification: selectedHCP.classification || "",
                    segmentation: selectedHCP.segmentation || "",
                    primary_city: selectedHCP.primary_city || "",
                    primary_address: selectedHCP.primary_address || "",
                    telephone: selectedHCP.telephone || "",
                    patients: selectedHCP.patients
                },

                insight: insight,
                next_plan: nextPlan,
                latitude: location.lat,
                longitude: location.lng
            };

            // POST Request
            const response = await apiClient.post('/visit-hce', payload); // Axios otomatis handle JSON body

            if (response.data.status) {
                // 2. CEK JIKA JOIN PROGRAM & AMBIL DATA ASLI DARI API
                if (isJoinProgram && response.data.data_doctor) {
                    const apiDoctor = response.data.data_doctor;

                    // Mapping data API ke format state modal
                    const successData = {
                        doctor_name: selectedHCP.name, // Nama ambil dari form local
                        username: apiDoctor.username,   // Dari API
                        password: apiDoctor.password,   // Dari API
                        referral_code: apiDoctor.referral, // Dari API
                        referral_link: apiDoctor.referral_link // Dari API
                    };

                    setRegisteredData(successData);
                    setShowSuccessModal(true);
                } else {
                    toast.success('Laporan kunjungan berhasil disimpan!');
                    handleReset();
                }
            } else {
                toast.error(response.data.message || 'Gagal menyimpan laporan');
            }

        } catch (error: any) {
            console.error("Submit Error:", error);
            toast.error('Terjadi kesalahan saat menyimpan data');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleExportHistory = () => {
        if (historyData.length === 0) {
            toast.error("Tidak ada data untuk diexport");
            return;
        }

        // 1. GROUPING DATA (Sama seperti sebelumnya)
        const groupedData: Record<string, VisitHistory[]> = {};
        historyData.forEach(item => {
            const key = item.hcp.id.toString();
            if (!groupedData[key]) groupedData[key] = [];
            groupedData[key].push(item);
        });

        // 2. PROSES DATA (Sama seperti sebelumnya)
        let maxVisits = 0;
        const processedRows: any[] = [];

        Object.values(groupedData).forEach(visits => {
            if (visits.length > maxVisits) maxVisits = visits.length;
            visits.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

            const first = visits[0];
            const row = [
                first.hcp.hce_territory || "-",
                first.hcp.hce_area,
                first.hcp.name,
                first.hci.name,
                first.hcp.primary_parent,
                first.hcp.type_hcp,
                first.hcp.speciality_1 || "-",
                first.hcp.speciality_2 || "-",
                visits.length
            ];

            visits.forEach(v => {
                row.push(
                    new Date(v.created_at).toLocaleDateString('id-ID'),
                    v.insight,
                    v.next_plan
                );
            });
            processedRows.push(row);
        });

        // 3. HEADER DATA
        const staticHeader = [
            "Territory Name", "Area", "Name HCP", "HCI Name", "Primary Parent",
            "Type", "Specialty 1", "Specialty 2", "Total Visit Frekuensi"
        ];
        const dynamicHeader = [];
        for (let i = 0; i < maxVisits; i++) {
            dynamicHeader.push("Date", "Insight Visit", "Next Plan Visit");
        }
        const finalHeader = [...staticHeader, ...dynamicHeader];

        const aoaData = [
            [`MONITORING HEALTHCARE VISIT ${startDate} s.d. ${endDate}`], // Baris 0 (Judul)
            [""],                            // Baris 1 (Spasi)
            finalHeader,                     // Baris 2 (Header Hijau)
            ...processedRows                 // Baris 3 dst (Data)
        ];

        // 4. BUAT WORKBOOK
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(aoaData);

        // =========================================================
        // 5. STYLING (LOGIC PEWARNAAN DI SINI)
        // =========================================================

        // Definisi Style Header (Hijau, Teks Putih, Bold, Center, Border)
        const headerStyle = {
            fill: { fgColor: { rgb: "369D66" } }, // Warna Hijau (Primary Fukumi)
            font: { color: { rgb: "FFFFFF" }, bold: true }, // Teks Putih Tebal
            alignment: { horizontal: "center", vertical: "center" },
            border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } }
            }
        };

        // Definisi Style Data Biasa (Border tipis)
        const dataStyle = {
            border: {
                top: { style: "thin", color: { rgb: "C0C0C0" } },
                bottom: { style: "thin", color: { rgb: "C0C0C0" } },
                left: { style: "thin", color: { rgb: "C0C0C0" } },
                right: { style: "thin", color: { rgb: "C0C0C0" } }
            },
            alignment: { vertical: "top", wrapText: true } // Wrap text agar insight panjang turun ke bawah
        };

        // Definisi Style Judul Utama (Bold Besar)
        const titleStyle = {
            font: { bold: true, sz: 16 }
        };

        // --- TERAPKAN STYLE KE SEL ---

        // A. Loop semua sel di worksheet
        const range = XLSX.utils.decode_range(worksheet['!ref'] || "A1:A1");

        for (let R = range.s.r; R <= range.e.r; ++R) {
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cell_address = XLSX.utils.encode_cell({ r: R, c: C });
                if (!worksheet[cell_address]) continue;

                // Baris ke-0 (Judul)
                if (R === 0) {
                    worksheet[cell_address].s = titleStyle;
                }
                // Baris ke-2 (Header Hijau)
                else if (R === 2) {
                    worksheet[cell_address].s = headerStyle;
                }
                // Baris Data (Row > 2)
                else if (R > 2) {
                    worksheet[cell_address].s = dataStyle;
                }
            }
        }

        // 6. ATUR LEBAR KOLOM
        const wscols = [
            { wch: 15 }, { wch: 20 }, { wch: 50 }, { wch: 25 }, { wch: 15 },
            { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 17 }
        ];
        for (let i = 0; i < maxVisits; i++) {
            wscols.push({ wch: 12 }, { wch: 40 }, { wch: 40 });
        }
        worksheet['!cols'] = wscols;

        // 7. DOWNLOAD
        XLSX.utils.book_append_sheet(workbook, worksheet, "Monitoring Visit");
        const fileName = `Monitoring_Visit_${startDate}_to_${endDate}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        toast.success("Export Excel Berhasil!");
    };

    const filteredHCIs = hcis.filter(h => h.name.toLowerCase().includes(hciSearch.toLowerCase()));
    const filteredHCPs = hcps.filter(h => h.name.toLowerCase().includes(hcpSearch.toLowerCase()));

    const handleLogout = () => {
        Cookies.remove('token');
        Cookies.remove('user_role');
        Cookies.remove('hce_profile');
        toast.success('Logout berhasil');
        router.push('/hce/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans">

            {/* MODALS */}
            <HCIFormModal
                isOpen={showHCIModal} onClose={() => setShowHCIModal(false)}
                initialName={hciSearch} onSubmit={handleSaveHCI}
            />
            <HCPFormModal
                isOpen={showHCPModal} onClose={() => setShowHCPModal(false)}
                initialName={hcpSearch} parentHCI={selectedHCI} onSubmit={handleSaveHCP}
            />
            <RegistrationSuccessModal
                isOpen={showSuccessModal} onClose={() => { setShowSuccessModal(false); handleReset(); }}
                data={registeredData}
            />

            {/* HEADER V5: PRIMARY COLOR THEME */}
            <header className="relative z-40 w-full bg-gradient-to-br from-[#369D66] to-[#1a4d3e] text-white shadow-xl rounded-b-[2.5rem] mb-15 transition-colors duration-300">

                {/* Background Texture (Opsional: Membuat warna primary tidak terlalu flat) */}
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] rounded-b-[2.5rem] pointer-events-none"></div>

                {/* Container Tengah */}
                <div className="max-w-3xl mx-auto px-4 py-5 flex justify-between items-center relative z-10">

                    {/* A. LOGO & BRANDING */}
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-1.5 rounded-lg shadow-md shadow-green-900/10">
                            <img
                                src="/fukumi-logo.png"
                                alt="Fukumi Logo"
                                className="h-5 w-auto"
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-widest uppercase leading-none text-white drop-shadow-sm">Fukumi</span>
                            <span className="text-[10px] text-green-100 font-medium tracking-wide uppercase leading-none mt-0.5">Healthcare</span>
                        </div>
                    </div>

                    {/* B. RIGHT SIDE: PROFILE & LOGOUT */}
                    <div className="flex items-center gap-3">

                        {/* 1. PROFILE TRIGGER */}
                        <button
                            onClick={() => setShowProfile(!showProfile)}
                            className={`flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-xl border transition-all duration-300 backdrop-blur-sm ${showProfile
                                ? 'bg-white/20 border-white/40 shadow-inner'
                                : 'bg-white/10 border-white/10 hover:bg-white/20 hover:border-white/30'
                                }`}
                        >
                            {/* Small Avatar */}
                            <div className="w-8 h-8 rounded-lg bg-white p-[2px] shadow-sm">
                                <div className="w-full h-full bg-green-50 rounded-[6px] flex items-center justify-center">
                                    <span className="text-sm font-bold text-primary">
                                        {user?.name?.charAt(0).toUpperCase() || <User size={14} />}
                                    </span>
                                </div>
                            </div>

                            {/* Name & Area */}
                            <div className="hidden md:flex flex-col items-start text-left">
                                <span className="text-xs font-bold text-white leading-none mb-0.5 drop-shadow-md">
                                    {user?.name || 'Agent'}
                                </span>
                                <span className="text-[10px] text-green-100 font-medium leading-none max-w-[100px] truncate">
                                    {user?.hce?.territory || user?.hce?.area || 'No Area'}
                                </span>
                            </div>

                            <ChevronDown size={14} className={`text-green-100 transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`} />
                        </button>

                        {/* 2. LOGOUT BUTTON */}
                        <button
                            onClick={handleLogout}
                            className="p-2.5 rounded-xl bg-white/10 hover:bg-red-500 hover:text-white text-white border border-white/10 transition-all shadow-sm"
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>


                    {/* ========================================================= */}
                    {/* C. DROPDOWN PANEL (THEME: PRIMARY) */}
                    {/* ========================================================= */}
                    {showProfile && (
                        <>
                            <div className="fixed inset-0 z-40 cursor-default" onClick={() => setShowProfile(false)}></div>

                            <div className="absolute top-full right-4 md:right-0 mt-2 w-[90vw] md:w-[500px] z-50 animate-fade-in-up">
                                {/* Ubah Background Dropdown juga jadi Primary agar senada */}
                                <div className="bg-[#369D66]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl shadow-green-900/30 p-6 text-white relative overflow-hidden">

                                    {/* Ornament */}
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -mr-10 -mt-10 pointer-events-none"></div>

                                    <button onClick={() => setShowProfile(false)} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors">
                                        <X size={18} />
                                    </button>

                                    {/* 1. Header Detail */}
                                    <div className="flex items-center gap-5 mb-6 relative z-10">
                                        <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-lg">
                                            <div className="w-full h-full bg-green-50 rounded-xl flex items-center justify-center">
                                                <span className="text-2xl font-bold text-[#369D66]">
                                                    {user?.name?.charAt(0).toUpperCase() || "A"}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-white tracking-tight">{user?.name}</h2>
                                            <div className="flex items-center gap-2 text-green-100 text-xs mt-1">
                                                <Briefcase size={12} />
                                                <span>{user?.hce?.position || 'Healthcare Executive'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Grid Info Details */}
                                    <div className="grid grid-cols-2 gap-3 relative z-10">
                                        {/* Territory */}
                                        <div className="bg-white/10 border border-white/10 rounded-xl p-3 hover:bg-white/20 transition-colors">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[10px] text-green-200 font-bold uppercase">Territory</span>
                                                <MapPin size={12} className="text-white/60" />
                                            </div>
                                            <p className="text-sm font-semibold truncate" title={user?.hce?.territory || '-'}>
                                                {user?.hce?.territory || '-'}
                                            </p>
                                        </div>

                                        {/* Region / Area */}
                                        <div className="bg-white/10 border border-white/10 rounded-xl p-3 hover:bg-white/20 transition-colors">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[10px] text-green-200 font-bold uppercase">Region / Area</span>
                                                <Globe size={12} className="text-white/60" />
                                            </div>
                                            <p className="text-sm font-semibold truncate">
                                                {user?.hce?.region || '-'} <span className="text-white/40">/</span> {user?.hce?.area || '-'}
                                            </p>
                                        </div>

                                        {/* Reporting */}
                                        <div className="bg-white/10 border border-white/10 rounded-xl p-3 hover:bg-white/20 transition-colors">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[10px] text-green-200 font-bold uppercase">Reporting To</span>
                                                <Users size={12} className="text-white/60" />
                                            </div>
                                            <p className="text-sm font-semibold truncate">
                                                {user?.hce?.reporting || '-'}
                                            </p>
                                        </div>

                                        {/* Email */}
                                        <div className="bg-white/10 border border-white/10 rounded-xl p-3 hover:bg-white/20 transition-colors">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[10px] text-green-200 font-bold uppercase">Email Account</span>
                                                <Mail size={12} className="text-white/60" />
                                            </div>
                                            <p className="text-xs md:text-sm font-mono font-semibold truncate" title={user?.email || '-'}>
                                                {user?.email || '-'}
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </>
                    )}
                </div>
            </header>

            {/* MAIN CONTENT */}
            <main className="max-w-3xl mx-auto -mt-8 px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    <Link href="/hce/list">
                        <div className="bg-white rounded-xl p-4 h-full shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <Database size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 text-sm">Master Data HCI & HCP</h3>
                                    <p className="text-xs text-gray-500">Kelola database Rumah Sakit & Dokter</p>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded-full text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shrink-0">
                                <ArrowRight size={16} />
                            </div>
                        </div>
                    </Link>

                    <Link href="/hce/cashback">
                        <div className="bg-white rounded-xl p-4 h-full shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-50 text-primary rounded-lg flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                                    <Wallet size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 text-sm">HCP Cashback & Order</h3>
                                    <p className="text-xs text-gray-500">Pantau cashback & order referral dokter</p>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded-full text-gray-400 group-hover:bg-green-50 group-hover:text-primary transition-colors shrink-0">
                                <ArrowRight size={16} />
                            </div>
                        </div>
                    </Link>
                </div>
                {/* TABS */}
                <div className="flex bg-white rounded-t-xl border-b border-gray-100 overflow-hidden shadow-sm">
                    <button onClick={() => setActiveTab('form')} className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 ${activeTab === 'form' ? 'text-primary border-b-2 border-primary bg-green-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <Plus size={18} /> Catat Visit Baru
                    </button>
                    <button onClick={() => setActiveTab('history')} className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 ${activeTab === 'history' ? 'text-primary border-b-2 border-primary bg-green-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <History size={18} /> Riwayat
                    </button>
                </div>

                <div className="bg-white rounded-b-xl shadow-md p-6 min-h-[500px]">
                    {activeTab === 'form' ? (
                        <div className="space-y-8 animate-fade-in-up">

                            {/* 1. SECTION HCI */}
                            <div className="space-y-3">
                                <label className={LABEL_STYLE + " flex items-center gap-2"}>
                                    <Building2 size={18} className="text-primary" /> Pilih Health Care Institute (HCI)
                                </label>

                                {!selectedHCI ? (
                                    <div className="relative">
                                        <div className="flex gap-2">
                                            {/* INPUT PENCARIAN */}
                                            <div className="relative flex-1">
                                                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                                                <input
                                                    type="text"
                                                    placeholder="Klik untuk pilih atau cari nama RS..."
                                                    className={`${INPUT_STYLE} pl-10`}
                                                    value={hciSearch}
                                                    onChange={(e) => setHciSearch(e.target.value)}
                                                    // UX: Buka list saat diklik/fokus
                                                    onFocus={() => setShowHCIDropdown(true)}
                                                    // UX: Tutup list saat klik di luar (delay agar klik item terbaca)
                                                    onBlur={() => setTimeout(() => setShowHCIDropdown(false), 200)}
                                                />

                                                {/* DROPDOWN LIST */}
                                                {showHCIDropdown && (
                                                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl max-h-60 overflow-y-auto animate-fade-in-down">
                                                        {isLoadingHCI ? (
                                                            <div className="p-4 text-center text-gray-400 text-xs">
                                                                <Loader2 className="animate-spin inline mr-2" size={14} /> Memuat data...
                                                            </div>
                                                        ) : (hciSearch ? filteredHCIs : hcis).length > 0 ? (
                                                            // Tampilkan hasil filter ATAU semua data jika search kosong
                                                            (hciSearch ? filteredHCIs : hcis).map(hci => (
                                                                <button
                                                                    key={hci.id}
                                                                    onClick={() => handleSelectHCI(hci)}
                                                                    className="w-full text-left px-4 py-3 hover:bg-green-50 border-b border-gray-50 last:border-0 text-sm text-gray-700 transition-colors"
                                                                >
                                                                    <span className="font-bold block text-gray-800">{hci.name}</span>
                                                                    <span className="text-xs text-gray-400 block truncate">{hci.primary_address || 'Alamat belum tersedia'}</span>
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="p-4 text-center text-gray-400 text-xs">
                                                                Tidak ada data ditemukan.
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* TOMBOL TAMBAH BARU (DISAMPING) */}
                                            <button
                                                onClick={() => setShowHCIModal(true)}
                                                className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-lg px-4 flex items-center justify-center transition-colors"
                                                title="Buat HCI Baru"
                                            >
                                                <Plus size={20} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex justify-between items-center animate-fade-in">
                                        <div>
                                            <p className="text-[10px] text-green-600 font-bold uppercase tracking-wider mb-1 bg-green-200 w-fit px-2 py-0.5 rounded-full">
                                                {selectedHCI.isNew ? 'HCI BARU' : 'HCI TERDAFTAR'}
                                            </p>
                                            <p className="font-bold text-gray-800 text-lg">{selectedHCI.name}</p>
                                            <p className="text-sm text-gray-500">{selectedHCI.primary_address || 'Alamat tidak tersedia'}</p>
                                        </div>
                                        <button onClick={() => { setSelectedHCI(null); setSelectedHCP(null); setHcps([]); setHciSearch(''); }} className="text-xs text-red-500 hover:text-red-700 hover:underline font-bold px-3 py-2">
                                            GANTI
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* 2. SECTION HCP */}
                            <div className={`space-y-3 transition-all duration-300 ${!selectedHCI ? 'opacity-50 pointer-events-none blur-[1px]' : 'opacity-100'}`}>
                                <label className={LABEL_STYLE + " flex items-center gap-2"}>
                                    <Stethoscope size={18} className="text-blue-600" /> Pilih Health Care Personality (HCP)
                                </label>

                                {!selectedHCP ? (
                                    <div className="relative">
                                        <div className="flex gap-2">
                                            {/* INPUT PENCARIAN HCP */}
                                            <div className="relative flex-1">
                                                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                                                <input
                                                    type="text"
                                                    placeholder={selectedHCI ? "Klik untuk pilih dokter..." : "Pilih HCI dulu"}
                                                    className={`${INPUT_STYLE} pl-10`}
                                                    value={hcpSearch}
                                                    onChange={(e) => setHcpSearch(e.target.value)}
                                                    disabled={!selectedHCI}
                                                    onFocus={() => setShowHCPDropdown(true)}
                                                    onBlur={() => setTimeout(() => setShowHCPDropdown(false), 200)}
                                                />

                                                {/* DROPDOWN LIST HCP */}
                                                {showHCPDropdown && selectedHCI && (
                                                    <div className="absolute z-40 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl max-h-60 overflow-y-auto animate-fade-in-down">
                                                        {isLoadingHCP ? (
                                                            <div className="p-4 text-center text-gray-400 text-xs">
                                                                <Loader2 className="animate-spin inline mr-2" size={14} /> Memuat data dokter...
                                                            </div>
                                                        ) : (hcpSearch ? filteredHCPs : hcps).length > 0 ? (
                                                            // Tampilkan hasil filter ATAU semua dokter di RS tsb
                                                            (hcpSearch ? filteredHCPs : hcps).map(hcp => (
                                                                <button
                                                                    key={hcp.id}
                                                                    onClick={() => { setSelectedHCP(hcp); setHcpSearch(''); }}
                                                                    className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-50 last:border-0 text-sm text-gray-700 transition-colors"
                                                                >
                                                                    <span className="font-bold block text-gray-800">{hcp.name}</span>
                                                                    <span className="text-xs text-gray-500">{hcp.type_hcp} • {hcp.speciality_1 || 'Umum'}</span>
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="p-4 text-center text-gray-400 text-xs">
                                                                Belum ada data dokter di RS ini.
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* TOMBOL TAMBAH HCP (DISAMPING) */}
                                            <button
                                                onClick={() => setShowHCPModal(true)}
                                                disabled={!selectedHCI}
                                                className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 rounded-lg px-4 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                title="Buat HCP Baru"
                                            >
                                                <Plus size={20} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex justify-between items-center animate-fade-in">
                                        <div>
                                            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mb-1 bg-blue-100 w-fit px-2 py-0.5 rounded-full">
                                                {selectedHCP.isNew ? 'HCP BARU' : 'HCP TERDAFTAR'}
                                            </p>
                                            <p className="font-bold text-gray-800 text-lg">{selectedHCP.name}</p>
                                            <p className="text-xs text-gray-500 mt-1">{selectedHCP.type_hcp} {selectedHCP.speciality_1 && `• ${selectedHCP.speciality_1}`}</p>
                                        </div>
                                        <button onClick={() => setSelectedHCP(null)} className="text-xs text-red-500 hover:text-red-700 hover:underline font-bold px-3 py-2">
                                            GANTI
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* 3. REPORTING */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={LABEL_STYLE}>Insight Visit</label>
                                    {/* Gunakan INPUT_STYLE di sini */}
                                    <textarea
                                        rows={4}
                                        className={INPUT_STYLE}
                                        placeholder="Ringkasan hasil kunjungan..."
                                        value={insight}
                                        onChange={(e) => setInsight(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className={LABEL_STYLE}>Next Plan</label>
                                    {/* Gunakan INPUT_STYLE di sini */}
                                    <textarea
                                        rows={4}
                                        className={INPUT_STYLE}
                                        placeholder="Rencana visit selanjutnya..."
                                        value={nextPlan}
                                        onChange={(e) => setNextPlan(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* 4. JOIN PROGRAM */}
                            <div className={`border-2 rounded-xl p-4 transition-all duration-300 cursor-pointer group ${isJoinProgram ? 'border-primary bg-green-50 shadow-md shadow-green-100' : 'border-gray-200 hover:border-primary/50 bg-white'}`} onClick={() => setIsJoinProgram(!isJoinProgram)}>
                                <div className="flex items-start gap-4">
                                    <div className={`mt-1 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${isJoinProgram ? 'bg-primary border-primary' : 'border-gray-300 bg-white'}`}>
                                        {isJoinProgram && <Check size={16} className="text-white" strokeWidth={3} />}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className={`font-bold text-sm ${isJoinProgram ? 'text-primary' : 'text-gray-700'}`}>Daftarkan HCP ke Fukumi Medical Program</h4>
                                        <p className="text-xs text-gray-500 mt-1">HCP akan otomatis didaftarkan sebagai Official Partner (Dapat Dashboard & QR).</p>
                                        {isJoinProgram && (
                                            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-green-700 bg-white px-3 py-2 rounded border border-green-200 animate-fade-in">
                                                <QrCode size={16} /> QR Code & Akses Login akan muncul setelah disimpan.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* BUTTONS */}
                            <div className="pt-4 border-t border-gray-100 flex gap-3">
                                <button onClick={handleReset} disabled={isSubmitting} className="px-6 py-3 rounded-lg border border-gray-300 text-gray-600 font-bold text-sm hover:bg-gray-50 flex-1">Reset</button>
                                <button onClick={handleSubmitReport} disabled={!selectedHCI || !selectedHCP || !insight || isSubmitting} className="px-6 py-3 rounded-lg bg-primary hover:bg-primary-dark text-white font-bold text-sm shadow-md shadow-green-200 disabled:opacity-50 disabled:shadow-none flex-1 flex items-center justify-center gap-2 transition-all">
                                    {isSubmitting ? <><Loader2 size={18} className="animate-spin" /> Menyimpan...</> : <><Send size={18} /> Simpan Laporan</>}
                                </button>
                            </div>

                        </div>
                    ) : (
                        <div className="space-y-6 animate-fade-in-up">

                            {/* 1. FILTER BAR */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-4">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Search */}
                                    <div className="relative">
                                        <label className={LABEL_STYLE}>Cari Nama</label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input type="text" placeholder="Cari HCI, HCP, atau Insight..." className={`${INPUT_STYLE} pl-9`} value={historySearch} onChange={(e) => { setHistorySearch(e.target.value); setCurrentPage(1); }} />
                                        </div>
                                    </div>
                                    {/* Date Range */}
                                    <div>
                                        <label className={LABEL_STYLE}>Rentang Tanggal</label>
                                        <div className="flex items-center gap-2">
                                            <input type="date" className={INPUT_STYLE} value={startDate} onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }} />
                                            <span className="text-gray-400">-</span>
                                            <input type="date" className={INPUT_STYLE} value={endDate} onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }} />
                                        </div>
                                    </div>
                                </div>

                                {/* TOMBOL EXPORT EXCEL */}
                                <div className="flex justify-end pt-2 border-t border-gray-200">
                                    <button
                                        onClick={handleExportHistory}
                                        disabled={historyData.length === 0}
                                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                                    >
                                        <FileSpreadsheet size={18} /> Export Data ke Excel
                                    </button>
                                </div>

                            </div>

                            {/* 2. LIST DATA */}
                            <div className="space-y-3">
                                {isLoadingHistory ? (
                                    <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                                        <Loader2 className="animate-spin mb-2 text-primary" size={32} />
                                        <p className="text-sm">Memuat riwayat...</p>
                                    </div>
                                ) : currentHistoryItems.length > 0 ? (
                                    currentHistoryItems.map((item) => (
                                        <div key={item.id} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors group shadow-sm hover:shadow-md">
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors text-sm">
                                                        {item.hcp.name}
                                                    </h4>
                                                    <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                                        <Building2 size={10} className="text-gray-400" /> {item.hci.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                                        <UserRound size={10} className="text-gray-400" /> {item.hce.territory} - {item.hce.name}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                                                        Done
                                                    </span>
                                                    <button
                                                        onClick={() => openEditVisitModal(item)}
                                                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                                        title="Edit Visit"
                                                    >
                                                        <Edit size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-600 mb-3 border-l-4 border-primary/30 space-y-2">
                                                <div>
                                                    <span className="font-bold text-gray-400 text-[10px] uppercase block mb-0.5">Insight Visit</span>
                                                    <p className="italic leading-relaxed text-gray-700">"{item.insight}"</p>
                                                </div>
                                                {item.next_plan && (
                                                    <div className="border-t border-gray-200 pt-2">
                                                        <span className="font-bold text-gray-400 text-[10px] uppercase block mb-0.5">Next Plan Visit</span>
                                                        <p className="italic leading-relaxed text-gray-700">"{item.next_plan}"</p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                                                <div className="flex items-center gap-1.5 font-medium text-gray-500">
                                                    <Calendar size={13} className="text-primary" />
                                                    {new Date(item.created_at).toLocaleString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    }).replace('.', ':')} WIB
                                                </div>
                                                <div className="flex items-center gap-1.5 max-w-[45%]" title={item.hcp.primary_address || ''}>
                                                    <MapPin size={13} className="text-primary flex-shrink-0" />
                                                    <span className="truncate">
                                                        {item.hcp.primary_address ? item.hcp.primary_address : 'Lokasi tidak tersedia'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-xl">
                                        <div className="bg-gray-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400"><Search size={20} /></div>
                                        <p className="text-gray-500 text-sm font-medium">Tidak ada data ditemukan</p>
                                        <p className="text-gray-400 text-xs mt-1">Coba ubah filter tanggal.</p>
                                    </div>
                                )}
                            </div>

                            {/* 3. PAGINATION (REFACTORED) */}
                            {!isLoadingHistory && filteredHistory.length > 0 && (
                                <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
                                    <p className="text-xs text-gray-500">Menampilkan <span className="font-bold">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredHistory.length)}</span> dari {filteredHistory.length} data</p>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-colors"><ChevronLeft size={16} /></button>
                                        <div className="flex gap-1">
                                            {(() => {
                                                const pages = [];
                                                if (totalPages <= 5) {
                                                    for (let i = 1; i <= totalPages; i++) pages.push(i);
                                                } else {
                                                    if (currentPage <= 3) {
                                                        pages.push(1, 2, 3, 4, '...', totalPages);
                                                    } else if (currentPage >= totalPages - 2) {
                                                        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
                                                    } else {
                                                        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
                                                    }
                                                }
                                                return pages.map((page, idx) => (
                                                    typeof page === 'number' ? (
                                                        <button key={idx} onClick={() => paginate(page)} className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === page ? 'bg-primary text-white shadow-md shadow-green-200 scale-110' : 'text-gray-500 hover:bg-gray-100'}`}>{page}</button>
                                                    ) : (
                                                        <span key={idx} className="w-8 h-8 flex items-center justify-center text-gray-400 text-xs font-bold">...</span>
                                                    )
                                                ));
                                            })()}
                                        </div>
                                        <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-colors"><ChevronRight size={16} /></button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                {/* === MODAL EDIT VISIT === */}
                {showEditVisitModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
                        <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden animate-scale-in">

                            {/* Header Modal */}
                            <div className="bg-gray-50 border-b border-gray-100 p-4 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-gray-800">Edit Catatan Visit</h3>
                                    <p className="text-xs text-gray-500">{editingVisit?.hcp?.name} di {editingVisit?.hci?.name}</p>
                                </div>
                                <button onClick={() => setShowEditVisitModal(false)} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                                    <X size={20} className="text-gray-500" />
                                </button>
                            </div>

                            {/* Form Content */}
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">Insight Visit</label>
                                    <textarea
                                        rows={3}
                                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                        value={editForm.insight}
                                        onChange={(e) => setEditForm({ ...editForm, insight: e.target.value })}
                                        placeholder="Tulis insight..."
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">Next Plan Visit</label>
                                    <textarea
                                        rows={2}
                                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                        value={editForm.next_plan}
                                        onChange={(e) => setEditForm({ ...editForm, next_plan: e.target.value })}
                                        placeholder="Rencana selanjutnya..."
                                    ></textarea>
                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                                <button
                                    onClick={() => setShowEditVisitModal(false)}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                                    disabled={isUpdatingVisit}
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleUpdateVisit}
                                    disabled={isUpdatingVisit}
                                    className="px-6 py-2 text-sm font-bold text-white bg-primary hover:bg-green-700 rounded-lg shadow-sm flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isUpdatingVisit ? <Loader2 size={16} className="animate-spin" /> : <Edit size={16} />}
                                    Simpan Perubahan
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}