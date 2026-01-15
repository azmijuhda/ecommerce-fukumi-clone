'use client';

import { useEffect, useState } from 'react';
import { 
  Plus, UserPlus, Search, Building2, Stethoscope, 
  Send, History, Check, QrCode, Loader2,
  Calendar,
  MapPin,
  ChevronLeft, ChevronRight, Filter,
  User,
  LogOut,
  Database,
  ArrowRight,
  FileSpreadsheet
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
  
  // STATE SEARCH
  const [hciSearch, setHciSearch] = useState('');
  const [hcpSearch, setHcpSearch] = useState('');
  
  // STATE MODALS
  const [showHCIModal, setShowHCIModal] = useState(false);
  const [showHCPModal, setShowHCPModal] = useState(false);

  // FORM INPUTS
  const [insight, setInsight] = useState('');
  const [nextPlan, setNextPlan] = useState('');
  const [isJoinProgram, setIsJoinProgram] = useState(false);
  
  // SUBMISSION STATE
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [registeredData, setRegisteredData] = useState<any>(null);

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
                    {headers: { 'Content-Type': 'application/x-www-form-urlencoded' }}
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
    if(!selectedHCI || !selectedHCP) return;
    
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

      {/* HEADER */}
      <header className="bg-primary text-white p-6 pb-12 rounded-b-[2.5rem] shadow-lg">
        <div className="max-w-3xl mx-auto flex justify-between items-start">
          
          {/* Kiri: Info User */}
          <div>
            <p className="text-primary-100 text-sm font-medium mb-1">
                Selamat Datang,
            </p>
            <h1 className="text-2xl font-bold leading-tight">
                {user ? user.name : 'Agent HCE'}
            </h1>
            <div className="flex items-center gap-2 mt-1 text-primary-200 text-xs bg-primary-dark/20 px-2 py-1 rounded-lg w-fit">
                <User size={12} />
                <span>{user ? user.email : 'Guest Mode'}</span>
            </div>
          </div>

          {/* Kanan: Avatar & Logout */}
          <div className="flex flex-col items-end gap-2">
              {/* Avatar Inisial */}
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30 text-white font-bold text-lg shadow-sm">
                {user ? user.name.charAt(0).toUpperCase() : <UserPlus size={20} />}
              </div>
              
              {/* Tombol Logout Kecil */}
              <button 
                onClick={handleLogout}
                className="text-[10px] flex items-center gap-1 text-primary-100 hover:text-white transition-colors"
              >
                <LogOut size={12} /> Logout
              </button>
          </div>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-3xl mx-auto -mt-8 px-4">
        <Link href="/hce/list">
            <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Database size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 text-sm">Master Data HCI & HCP</h3>
                        <p className="text-xs text-gray-500">Kelola database Rumah Sakit & Dokter</p>
                    </div>
                </div>
                <div className="bg-gray-50 p-2 rounded-full text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <ArrowRight size={16} />
                </div>
            </div>
        </Link>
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
                        <Building2 size={18} className="text-primary"/> Pilih Health Care Institute (HCI)
                    </label>
                    {!selectedHCI ? (
                        <div className="relative">
                            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                            {/* Gunakan INPUT_STYLE di sini */}
                            <input 
                                type="text" 
                                placeholder="Cari nama RS / Klinik..." 
                                className={`${INPUT_STYLE} pl-10`} 
                                value={hciSearch} 
                                onChange={(e) => setHciSearch(e.target.value)}
                            />
                            {hciSearch && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                    {isLoadingHCI ? (
                                        <div className="p-4 text-center text-gray-400 text-xs">
                                            <Loader2 className="animate-spin inline mr-2" size={14}/> Memuat data...
                                        </div>
                                    ) : filteredHCIs.length > 0 ? (
                                        filteredHCIs.map(hci => (
                                            <button key={hci.id} onClick={() => handleSelectHCI(hci)} className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 text-sm text-gray-700">
                                                <span className="font-bold block">{hci.name}</span>
                                                <span className="text-xs text-gray-400 block truncate">{hci.primary_address || 'Alamat belum tersedia'}</span>
                                            </button>
                                        ))
                                    ) : (
                                        <button onClick={() => setShowHCIModal(true)} className="w-full text-left px-4 py-3 text-primary font-medium hover:bg-green-50 text-sm flex items-center gap-2">
                                            <Plus size={16} /> Tambahkan "{hciSearch}" (Buka Form)
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">
                                    {selectedHCI.isNew ? 'HCI BARU' : 'HCI TERDAFTAR'}
                                </p>
                                <p className="font-bold text-gray-800 text-lg">{selectedHCI.name}</p>
                                <p className="text-sm text-gray-500">{selectedHCI.primary_address || 'Alamat tidak tersedia'}</p>
                            </div>
                            <button onClick={() => { setSelectedHCI(null); setSelectedHCP(null); setHcps([]); }} className="text-xs text-red-500 hover:underline font-semibold">Ganti</button>
                        </div>
                    )}
                </div>

                {/* 2. SECTION HCP */}
                <div className={`space-y-3 transition-opacity ${!selectedHCI ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    <label className={LABEL_STYLE + " flex items-center gap-2"}>
                        <Stethoscope size={18} className="text-blue-600"/> Pilih Health Care Personality (HCP)
                    </label>
                    {!selectedHCP ? (
                        <div className="relative">
                            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                            {/* Gunakan INPUT_STYLE di sini */}
                            <input 
                                type="text" 
                                placeholder={selectedHCI ? `Cari Dokter di ${selectedHCI.name}...` : "Pilih HCI terlebih dahulu"} 
                                className={`${INPUT_STYLE} pl-10`} 
                                value={hcpSearch} 
                                onChange={(e) => setHcpSearch(e.target.value)} 
                                disabled={!selectedHCI}
                            />
                            {hcpSearch && selectedHCI && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                    {isLoadingHCP ? (
                                        <div className="p-4 text-center text-gray-400 text-xs">
                                            <Loader2 className="animate-spin inline mr-2" size={14}/> Memuat data dokter...
                                        </div>
                                    ) : filteredHCPs.length > 0 ? (
                                        filteredHCPs.map(hcp => (
                                            <button key={hcp.id} onClick={() => { setSelectedHCP(hcp); setHcpSearch(''); }} className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 text-sm text-gray-700">
                                                <span className="font-bold block">{hcp.name}</span>
                                                <span className="text-xs text-gray-500">{hcp.type_hcp} - {hcp.speciality_1}</span>
                                            </button>
                                        ))
                                    ) : (
                                        <button onClick={() => setShowHCPModal(true)} className="w-full text-left px-4 py-3 text-blue-600 font-medium hover:bg-blue-50 text-sm flex items-center gap-2">
                                            <Plus size={16} /> Tambahkan "{hcpSearch}" (Buka Form)
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">{selectedHCP.isNew ? 'HCP BARU' : 'HCP TERDAFTAR'}</p>
                                <p className="font-bold text-gray-800 text-lg">{selectedHCP.name}</p>
                                <p className="text-xs text-gray-500 mt-1">{selectedHCP.type_hcp} {selectedHCP.speciality_1 && `• ${selectedHCP.speciality_1}`}</p>
                            </div>
                            <button onClick={() => setSelectedHCP(null)} className="text-xs text-red-500 hover:underline font-semibold">Ganti</button>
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
                                    <QrCode size={16}/> QR Code & Akses Login akan muncul setelah disimpan.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* BUTTONS */}
                <div className="pt-4 border-t border-gray-100 flex gap-3">
                    <button onClick={handleReset} disabled={isSubmitting} className="px-6 py-3 rounded-lg border border-gray-300 text-gray-600 font-bold text-sm hover:bg-gray-50 flex-1">Reset</button>
                    <button onClick={handleSubmitReport} disabled={!selectedHCI || !selectedHCP || !insight || isSubmitting} className="px-6 py-3 rounded-lg bg-primary hover:bg-primary-dark text-white font-bold text-sm shadow-md shadow-green-200 disabled:opacity-50 disabled:shadow-none flex-1 flex items-center justify-center gap-2 transition-all">
                        {isSubmitting ? <><Loader2 size={18} className="animate-spin"/> Menyimpan...</> : <><Send size={18} /> Simpan Laporan</>}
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
                                <input type="text" placeholder="Cari HCI, HCP, atau Insight..." className={`${INPUT_STYLE} pl-9`} value={historySearch} onChange={(e) => { setHistorySearch(e.target.value); setCurrentPage(1); }}/>
                            </div>
                        </div>
                        {/* Date Range */}
                        <div>
                            <label className={LABEL_STYLE}>Rentang Tanggal</label>
                            <div className="flex items-center gap-2">
                                <input type="date" className={INPUT_STYLE} value={startDate} onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }}/>
                                <span className="text-gray-400">-</span>
                                <input type="date" className={INPUT_STYLE} value={endDate} onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }}/>
                            </div>
                        </div>
                    </div>

                    {/* TOMBOL EXPORT EXCEL (BARU) */}
                    <div className="flex justify-end pt-2 border-t border-gray-200">
                         <button 
                            onClick={handleExportHistory}
                            disabled={historyData.length === 0}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                        >
                            <FileSpreadsheet size={18}/> Export Data ke Excel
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
        
                                {/* Header: Nama Dokter & RS */}
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors text-sm">
                                            {item.hcp.name}
                                        </h4>
                                        <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                            <Building2 size={10} className="text-gray-400"/> {item.hci.name}
                                        </p>
                                    </div>
                                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                                        Done
                                    </span>
                                </div>
                                
                                {/* Content: Insight & Next Plan */}
                                <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-600 mb-3 border-l-4 border-primary/30 space-y-2">
                                    {/* Insight Section */}
                                    <div>
                                        <span className="font-bold text-gray-400 text-[10px] uppercase block mb-0.5">Insight Visit</span>
                                        <p className="italic leading-relaxed text-gray-700">"{item.insight}"</p>
                                    </div>

                                    {/* Next Plan Section (Dipisah garis tipis) */}
                                    {item.next_plan && (
                                        <div className="border-t border-gray-200 pt-2">
                                            <span className="font-bold text-gray-400 text-[10px] uppercase block mb-0.5">Next Plan Visit</span>
                                            <p className="italic leading-relaxed text-gray-700">"{item.next_plan}"</p>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Footer: Tanggal + Jam & Lokasi */}
                                <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                                    <div className="flex items-center gap-1.5 font-medium text-gray-500">
                                        <Calendar size={13} className="text-primary"/> 
                                        {/* Format: 13 Jan 2026, 14:30 */}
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
                            <div className="bg-gray-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400"><Search size={20}/></div>
                            <p className="text-gray-500 text-sm font-medium">Tidak ada data ditemukan</p>
                            <p className="text-gray-400 text-xs mt-1">Coba ubah filter tanggal.</p>
                        </div>
                    )}
                </div>

                {/* 3. PAGINATION */}
                {!isLoadingHistory && filteredHistory.length > 0 && (
                    <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
                        <p className="text-xs text-gray-500">Menampilkan <span className="font-bold">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredHistory.length)}</span> dari {filteredHistory.length} data</p>
                        <div className="flex items-center gap-2">
                            <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"><ChevronLeft size={16} /></button>
                            <div className="flex gap-1">
                                {Array.from({ length: totalPages }).map((_, idx) => (
                                    <button key={idx} onClick={() => paginate(idx + 1)} className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${currentPage === idx + 1 ? 'bg-primary text-white shadow-md shadow-green-200' : 'text-gray-500 hover:bg-gray-100'}`}>{idx + 1}</button>
                                ))}
                            </div>
                            <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}