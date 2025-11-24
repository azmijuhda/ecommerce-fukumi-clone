import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-6 bg-white">
      <AlertTriangle className="w-24 h-24 text-yellow-600 mb-6" />
      
      <h1 className="text-6xl font-bold text-gray-800">404</h1>
      <h2 className="text-2xl font-semibold text-gray-700 mt-2 mb-4">
        Halaman Tidak Ditemukan
      </h2>
      <p className="text-gray-500 mb-8 max-w-md">
        Maaf, kami tidak dapat menemukan halaman yang Anda cari. Mungkin halaman tersebut telah dihapus atau URL-nya salah.
      </p>
      
      <Link 
        href="/"
        className="bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors"
      >
        Kembali ke Homepage
      </Link>
    </div>
  );
}