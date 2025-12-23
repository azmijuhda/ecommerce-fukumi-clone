'use client';

import { useEffect, useState } from 'react';
import { 
  User, 
  CreditCard, 
  Lock, 
  Camera, 
  Save, 
  MapPin, 
  Mail, 
  Phone, 
  ShieldUser
} from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import Cookies from 'js-cookie';

export default function DoctorProfilePage() {
  const [activeTab, setActiveTab] = useState<'general' | 'bank' | 'security'>('general');
  const [isLoading, setIsLoading] = useState(false);

  // Mock Data User
  const [formData, setFormData] = useState({
    name: '',
    specialist: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    
    // Bank Data
    bank_name: '',
    account_number: '',
    account_holder: '',
    
    // Password
    current_password: '',
    new_password: '',
    confirm_password: ''
  }); 

  useEffect(() => {
    const doctorDataCookie = Cookies.get('doctor_data');
    
    if (doctorDataCookie) {
        try {
            const user = JSON.parse(doctorDataCookie);
            const doctor = user.doctor || {};

            // Ambil nama spesialis jika ada relasinya
            const specialistName = doctor.speciality_1_relation?.name 
                ? `${doctor.speciality_1_relation.name} ${doctor.speciality_2_relation?.name ? '& ' + doctor.speciality_2_relation.name : ''}`
                : '';

            // Update State Form
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                // Fallback: Jika email null, tampilkan username atau string kosong
                username: user.username || '', 
                email: user.email || '', 
                phone: doctor.phone || doctor.wa || '',
                // Gabungkan alamat jika ada
                address: doctor.address || '', 
                specialist: specialistName,

                // Data Bank
                bank_name: doctor.bank_name || 'BCA',
                // Perhatikan: JSON ada 'virtual_account_number' & 'bank_account_number'
                // Biasanya untuk pencairan kita butuh 'bank_account_number' (rekening pribadi dokter)
                // Tapi jika null, biarkan kosong agar dokter mengisi sendiri
                account_number: doctor.bank_account_number || '', 
                account_holder: doctor.bank_account_holder || ''
            }));

        } catch (err) {
            console.error("Gagal parsing data dokter", err);
        }
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulasi API Call
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Perubahan berhasil disimpan!');
      // Reset password field jika tab security
      if (activeTab === 'security') {
        setFormData(prev => ({ ...prev, current_password: '', new_password: '', confirm_password: '' }));
      }
    }, 1500);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan Profil</h1>
        <p className="text-gray-500 text-sm">Kelola informasi pribadi, rekening pencairan, dan keamanan akun Anda.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR MENU (KIRI) */}
        <div className="w-full md:w-1/3 lg:w-1/4 space-y-6">
          
          {/* Kartu Foto Profil */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
             <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-green-50">
                    <Image 
                        src="/doctor.png" // Ganti dengan avatar user
                        alt="Profile" 
                        width={96} 
                        height={96} 
                        className="object-cover w-full h-full bg-gray-50"
                    />
                </div>
                {/* <button className="absolute bottom-0 right-0 bg-white border shadow-md p-1.5 rounded-full text-gray-600 hover:text-primary transition-colors">
                    <Camera size={14} />
                </button> */}
             </div>
             <h3 className="font-bold text-gray-800">{formData.name}</h3>
             <p className="text-xs text-gray-500 mb-3">{formData.specialist}</p>
             <div className="flex items-center justify-center gap-2">
                <span className="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full uppercase">Verified Partner</span>
             </div>
          </div>

          {/* Menu Navigasi */}
          <nav className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <button 
                onClick={() => setActiveTab('general')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4
                ${activeTab === 'general' ? 'border-primary bg-green-50 text-primary' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}
            >
                <User size={18} /> Informasi Pribadi
            </button>
            <button 
                onClick={() => setActiveTab('bank')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4
                ${activeTab === 'bank' ? 'border-primary bg-green-50 text-primary' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}
            >
                <CreditCard size={18} /> Rekening Pencairan
            </button>
            <button 
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4
                ${activeTab === 'security' ? 'border-primary bg-green-50 text-primary' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}
            >
                <Lock size={18} /> Kata Sandi
            </button>
          </nav>
        </div>

        {/* AREA FORM (KANAN) */}
        <div className="flex-1">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8">
                
                {/* --- TAB 1: INFORMASI PRIBADI --- */}
                {activeTab === 'general' && (
                    <form onSubmit={handleSave} className="space-y-6 animate-fade-in-up">
                        <div className="border-b border-gray-200 pb-4 mb-4">
                            <h2 className="text-lg font-bold text-gray-800">Biodata Diri</h2>
                            <p className="text-sm text-gray-500">Informasi ini akan ditampilkan pada profil publik (jika diaktifkan).</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                                <div className="relative">
                                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" required />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gelar / Spesialis</label>
                                <input type="text" name="specialist" value={formData.specialist} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" placeholder="Contoh: Ahli Gizi" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                <div className="relative">
                                    <ShieldUser size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                                    <input name="username" value={formData.username} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed" disabled />
                                </div>
                                <p className="text-xs text-gray-400 mt-1">Username tidak dapat diubah.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp</label>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" required />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Praktik / Klinik</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-gray-400"/>
                                    <textarea name="address" rows={3} value={formData.address} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200 flex justify-end">
                            <button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 disabled:bg-gray-400">
                                {isLoading ? 'Menyimpan...' : <><Save size={18} /> Simpan Perubahan</>}
                            </button>
                        </div>
                    </form>
                )}

                {/* --- TAB 2: REKENING BANK --- */}
                {activeTab === 'bank' && (
                    <form onSubmit={handleSave} className="space-y-6 animate-fade-in-up">
                        <div className="border-b border-gray-200 pb-4 mb-4">
                            <h2 className="text-lg font-bold text-gray-800">Rekening Pencairan</h2>
                            <p className="text-sm text-gray-500">Pastikan data rekening benar agar komisi bisa dicairkan.</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-lg mb-6 flex gap-3 text-sm text-yellow-800">
                             <div className="mt-0.5"><CreditCard size={16}/></div>
                             <p>Nama pemilik rekening <strong>harus sama</strong> dengan nama pada KTP Anda untuk proses verifikasi pencairan dana.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Bank</label>
                                <select name="bank_name" value={formData.bank_name} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none bg-white">
                                    <option value="BCA">BCA</option>
                                    <option value="MANDIRI">Mandiri</option>
                                    <option value="BNI">BNI</option>
                                    <option value="BRI">BRI</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Rekening</label>
                                <input type="text" name="account_number" value={formData.account_number} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none font-mono tracking-wide" placeholder="Contoh: 1234567890" required />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pemilik Rekening</label>
                                <input type="text" name="account_holder" value={formData.account_holder} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none uppercase" placeholder="SESUAI BUKU TABUNGAN" required />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200 flex justify-end">
                            <button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 disabled:bg-gray-400">
                                {isLoading ? 'Menyimpan...' : <><Save size={18} /> Update Rekening</>}
                            </button>
                        </div>
                    </form>
                )}

                {/* --- TAB 3: PASSWORD --- */}
                {activeTab === 'security' && (
                    <form onSubmit={handleSave} className="space-y-6 animate-fade-in-up">
                        <div className="border-b border-gray-200 pb-4 mb-4">
                            <h2 className="text-lg font-bold text-gray-800">Ubah Kata Sandi</h2>
                            <p className="text-sm text-gray-500">Gunakan password yang kuat (minimal 8 karakter) untuk keamanan akun.</p>
                        </div>

                        <div className="space-y-4 max-w-md">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password Saat Ini</label>
                                <input type="password" name="current_password" value={formData.current_password} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" placeholder="••••••••" required />
                            </div>
                            <div className="pt-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password Baru</label>
                                <input type="password" name="new_password" value={formData.new_password} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" placeholder="Minimal 8 karakter" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password Baru</label>
                                <input type="password" name="confirm_password" value={formData.confirm_password} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none" placeholder="Ulangi password baru" required />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200 flex justify-end">
                            <button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 disabled:bg-gray-400">
                                {isLoading ? 'Menyimpan...' : <><Save size={18} /> Ganti Password</>}
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
      </div>
    </div>
  );
}