import axios from 'axios';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

// 1. Setup URL Backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api';

// 2. Buat Instance Axios
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // withCredentials: false biasanya default, tapi jika nanti butuh cookie antar domain, ubah jadi true
  withCredentials: false, 
});

// =====================================================================
// HELPER: FUNGSI LOGOUT OTOMATIS
// =====================================================================
const handleSessionExpired = () => {
    // 1. Tentukan Tujuan Redirect Berdasarkan URL Saat Ini
    let loginUrl = '/login'; // Default url jika tidak terdeteksi

    if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;

        // Cek apakah user sedang di halaman HCE atau Doctor
        if (currentPath.includes('/hce')) {
            loginUrl = '/hce/login';
        } else if (currentPath.includes('/doctor')) {
            loginUrl = '/doctor/login'; // Sesuaikan dengan route login dokter Anda
        } else if (currentPath.includes('/admin')) {
             loginUrl = '/admin/login'; // Jika nanti ada admin panel
        }
    }

    // 2. Tampilkan Toast (Cegah Spam)
    if (!document.cookie.includes('session_expired_toast=true')) {
        toast.error("Sesi Anda telah berakhir. Silakan login kembali.", {
            id: 'session-expired',
            duration: 4000
        });
        document.cookie = "session_expired_toast=true; max-age=5; path=/";
    }

    // 3. Hapus Semua Kemungkinan Cookie (HCE & Doctor)
    // Sebaiknya hapus semua agar bersih
    Cookies.remove('token');
    Cookies.remove('user_role');
    Cookies.remove('hce_profile');      // Data profil HCE
    Cookies.remove('doctor_profile');   // Data profil Doctor (jika ada)

    // 4. Redirect ke Halaman Login yang Sesuai
    setTimeout(() => {
        if (typeof window !== 'undefined') {
            window.location.href = loginUrl; // <-- Redirect dinamis
        }
    }, 1000); 
};

// =====================================================================
// INTERCEPTOR: PENJAGA PINTU RESPON
// =====================================================================
apiClient.interceptors.response.use(
  // 1. JIKA RESPON SUKSES (Status 2xx)
  (response) => {
    // Cek Logic API Custom:
    // Kadang backend return status 200, tapi isinya { status: false, message: "Invalid session" }
    if (response.data && response.data.status === false) {
        const msg = response.data.message?.toLowerCase() || '';
        
        // Deteksi kata kunci error session
        if (msg.includes('session') || msg.includes('token') || msg.includes('unauthorized') || msg.includes('expired')) {
            handleSessionExpired();
            // Reject agar masuk ke catch di component, tapi redirect sudah jalan
            return Promise.reject(new Error("Session Expired")); 
        }
    }
    return response;
  },

  // 2. JIKA RESPON ERROR (Status 4xx, 5xx)
  (error) => {
    if (error.response) {
        const { status } = error.response;

        // Tangkap 401 (Unauthorized) atau 403 (Forbidden)
        if (status === 401 || status === 403) {
             handleSessionExpired();
        }
        
        // Tangkap 400 Bad Request (Jika backend pakai 400 untuk session mati)
        if (status === 400) {
            const msg = error.response.data?.message?.toLowerCase() || '';
            if (msg.includes('session') || msg.includes('token')) {
                handleSessionExpired();
            }
        }
    } else {
        // Error Network / Server Down
        toast.error("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    }

    return Promise.reject(error);
  }
);

export default apiClient;