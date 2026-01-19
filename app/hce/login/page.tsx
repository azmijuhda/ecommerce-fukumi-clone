'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api';

export default function HCELoginPage() {
  const router = useRouter();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error('Mohon isi Username dan Password');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await apiClient.post('/login-hce', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const resData = response.data;

      if (resData.status === true) {
        toast.success(resData.message || 'Login Berhasil!');
        Cookies.set('token', resData.session_id, { expires: 7, path: '/' });
        Cookies.set('user_role', 'hce', { expires: 7, path: '/' });
        Cookies.set('hce_profile', JSON.stringify(resData.user), { expires: 7, path: '/' });
        router.push('/hce/dashboard');
      } else {
        toast.error(resData.message || 'Username atau password salah');
      }

    } catch (error: any) {
      console.error("Login Error:", error);
      const errorMsg = error.response?.data?.message || 'Terjadi kesalahan pada server';
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-100 relative overflow-hidden font-sans">
      
      {/* Background Ornaments (Opsional - Pemanis Visual) */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-200/20 rounded-full blur-3xl" />

      <div className="w-full max-w-md p-6 relative z-10">
        
        {/* === HEADER LOGO & BRANDING === */}
        <div className="flex flex-col items-center mb-8 animate-fade-in-up">
           <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm px-6 py-3 rounded-full shadow-sm border border-white/60">
                {/* Logo Fukumi */}
                {/* Pastikan width/height sesuai. Jika punya file lokal, ganti src='/images/logo.png' */}
                <img 
                    src="/fukumi-logo.png" 
                    alt="Fukumi Logo" 
                    className="h-8 w-auto object-contain"
                />
                
                {/* Separator Line */}
                <div className="h-6 w-px bg-gray-300"></div>

                {/* Teks Healthcare */}
                <span className="text-lg text-primary font-bold text-gray-600 tracking-wide uppercase">
                    Healthcare
                </span>
           </div>
           <p className="mt-4 text-gray-500 text-sm">Portal HCE Manajemen & Monitoring Visit</p>
        </div>

        {/* === LOGIN CARD === */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-green-100/50 border border-white p-8 animate-fade-in-up delay-100">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 text-center">Selamat Datang</h2>
            <p className="text-center text-gray-400 text-sm mt-1">Masuk untuk mengakses dashboard</p>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            
            {/* Email Input */}
            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">
                Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-primary text-gray-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text" 
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all outline-none placeholder:text-gray-400"
                  placeholder="name@fukumi.co.id"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-primary text-gray-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all outline-none placeholder:text-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-4 px-4 bg-primary hover:bg-green-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-green-200 hover:shadow-green-300 transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                    <>
                        <Loader2 className="animate-spin" size={20}/> Memproses...
                    </>
                ) : (
                    <>
                        Masuk Dashboard <ArrowRight size={18} strokeWidth={2.5} />
                    </>
                )}
              </button>
            </div>

          </form>

          {/* Footer Copyright */}
          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <p className="text-xs text-gray-400">
              &copy; {new Date().getFullYear()} Fukumi Healthcare. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}