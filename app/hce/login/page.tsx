'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api'; // Pastikan path ini sesuai dengan helper API Anda

export default function HCELoginPage() {
  const router = useRouter();
  
  // State form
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
      // 1. Siapkan data sesuai request body: username, password
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      // 2. Tembak API Login
      // Ganti '/login' dengan endpoint yang sesuai jika berbeda (misal: '/hce/login')
      const response = await apiClient.post('/login-hce', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const resData = response.data;

      // 3. Cek Status Response
      if (resData.status === true) {
        toast.success(resData.message || 'Login Berhasil!');

        // A. Simpan Session ID (Token) ke Cookie
        // Expired diset 1 hari (bisa disesuaikan)
        Cookies.set('token', resData.session_id, { expires: 7, path: '/' });
        
        // B. Simpan Role (untuk middleware/proteksi route)
        Cookies.set('user_role', 'hce', { expires: 7, path: '/' });

        // C. Simpan Profil User (untuk ditampilkan di Dashboard: "Halo, [Name]")
        Cookies.set('hce_profile', JSON.stringify(resData.user), { expires: 7, path: '/' });

        // 4. Redirect ke Dashboard HCE
        router.push('/hce/dashboard');
      } else {
        // Jika status false (Login gagal dari sisi logic API)
        toast.error(resData.message || 'Username atau password salah');
      }

    } catch (error: any) {
      console.error("Login Error:", error);
      // Handle error jaringan atau server error (500, 404, dll)
      const errorMsg = error.response?.data?.message || 'Terjadi kesalahan pada server';
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-6">
             <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-2xl">F</div>
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900">
          HCE Portal
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Silakan masuk menggunakan akun HCE Anda
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-100 sm:rounded-xl sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleLogin}>
            
            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-sm font-bold text-gray-700">
                Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="email" 
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary sm:text-sm transition-colors outline-none"
                  placeholder="Masukkan username anda"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-bold text-gray-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary sm:text-sm transition-colors outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 transition-all"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20}/> : (
                    <>
                        Masuk Dashboard <ArrowRight size={18} />
                    </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}