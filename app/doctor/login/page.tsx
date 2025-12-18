'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api';
import toast from 'react-hot-toast';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  Stethoscope, 
  User
} from 'lucide-react';
import { json } from 'stream/consumers';

export default function DoctorLoginPage() {
  const router = useRouter();
  
  // State Form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // State UI
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // ... setup formData ...
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await apiClient.post('/login-doctor', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });


      // AMBIL DATA DARI RESPONSE BARU
      const { status, message, session_id, user } = response.data;

      if (status === true && session_id) {
        // 1. Simpan Token Sesi
        Cookies.set('token', session_id, { expires: 7 }); 
        Cookies.set('user_role', 'doctor', { expires: 7 });

        // 2. SIMPAN DATA USER LENGKAP KE COOKIE (Stringify)
        // Kita simpan agar bisa dibaca di halaman Profile nanti
        Cookies.set('doctor_data', JSON.stringify(user), { expires: 7 });
        
        toast.success(message || 'Login berhasil!');
        
        setTimeout(() => {
          router.push('/doctor/dashboard');
        }, 1000);
      } else {
        throw new Error(message || 'Gagal login.');
      }

    } catch (error: any) {
        toast.error('Username atau password salah.');

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      
      {/* BAGIAN KIRI: Form Login */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 md:p-12 lg:p-24 relative">
        
        {/* Tombol Kembali ke Home */}
        {/* <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors">
            <ArrowLeft size={16} /> Kembali ke Beranda
        </Link> */}

        <div className="max-w-md w-full mx-auto animate-fade-in-down">
            {/* Logo Mobile (Hanya muncul di layar kecil) */}
            <div className="lg:hidden mb-8 flex justify-center">
                <Image src="/fukumi-logo.png" alt="Fukumi" width={120} height={40} />
            </div>

            <div className="mb-10">
                <h1 className="text-3xl font-bold text-primary mb-2">Fukumi Healthcare</h1>
                <p className="text-gray-500">Masuk untuk mengelola pasien dan melihat perkembangan cashback Anda.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
                
                {/* Input Username */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <User size={20} />
                        </div>
                        <input 
                            type="text" 
                            required
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            placeholder="drfukumi"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                </div>
                
                {/* Input Password */}
                <div>
                    <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <a href="#" className="text-sm font-medium text-primary hover:text-primary-dark">Lupa password?</a>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <Lock size={20} />
                        </div>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            required
                            className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Memverifikasi...
                        </span>
                    ) : 'Masuk ke Dashboard'}
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                <p className="text-sm text-gray-500">
                    Tertarik bergabung sebagai mitra Fukumi? <br/>
                    <a href="#" className="font-semibold text-primary hover:underline">Ajukan Kemitraan</a>
                </p>
            </div>
        </div>
      </div>

      {/* BAGIAN KANAN: Visual / Branding (Hanya tampil di Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden items-center justify-center">
        
        {/* Pattern Background Overlay */}
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
        
        {/* Lingkaran Hiasan */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-green-900 opacity-20 rounded-full blur-3xl"></div>

        <div className="relative z-10 text-center px-12 max-w-lg animate-fade-in-up">
            <div className="p-4 inline-block mb-6">
                 <Image src="/fukumi-white.png" alt="Fukumi" width={180} height={60} className="object-contain" />
            </div>
            
            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
                Bersama Membangun <br/> Indonesia Lebih Sehat.
            </h2>
            <p className="text-green-100 text-lg leading-relaxed">
                Platform khusus mitra dokter dan ahli gizi untuk memantau perkembangan pasien dan mengelola program referral secara transparan.
            </p>

            {/* Testimonial Mini / Trust Signal */}
            <div className="mt-12 flex items-center justify-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="bg-white p-2 rounded-full text-primary">
                    <Stethoscope size={24} />
                </div>
                <div className="text-left">
                    <p className="text-white font-bold text-sm">Terpercaya</p>
                    <p className="text-green-100 text-xs">Bergabung dengan 500+ Mitra</p>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
}