'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Wallet, 
  UserCircle,
  ChevronLeft, // Icon Toggle
  ChevronRight, // Icon Toggle
  LogOut 
} from 'lucide-react';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';

const menuItems = [
  { name: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard },
  { name: 'Riwayat Transaksi', href: '/doctor/transactions', icon: ShoppingBag },
  // { name: 'Pencairan Cashback', href: '/doctor/payouts', icon: Wallet },
  // { name: 'Profil & Akun', href: '/doctor/profile', icon: UserCircle },
];

// 1. Definisikan Props untuk Collapse
interface SidebarProps {
    isCollapsed: boolean;
    toggleSidebar: () => void;
}

export default function DoctorSidebar({ isCollapsed, toggleSidebar }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [userName, setUserName] = useState('Partner');

  useEffect(() => {
    // Ambil nama dari cookie sesuai kode Anda
    const profileCookie = Cookies.get('doctor_data');
    if (profileCookie) {
        try {
            const user = JSON.parse(profileCookie);
            if (user.name) setUserName(user.name);
        } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    Cookies.remove('token');
    Cookies.remove('user_role');
    Cookies.remove('doctor_profile');
    toast.success('Berhasil keluar');
    router.push('/doctor/login');
  };

  return (
    <aside className="bg-white flex flex-col h-full font-sans relative transition-all duration-300"> 
      
      {/* 2. TOMBOL TOGGLE (Desktop Only) */}
      <button 
        onClick={toggleSidebar}
        className="hidden md:flex absolute -right-3 top-9 bg-white border border-gray-200 text-gray-500 hover:text-primary rounded-full p-1 shadow-sm z-50 transition-colors"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Logo Area */}
      <div className={`p-6 flex items-center justify-center transition-all duration-300 ${isCollapsed ? 'px-2 py-8' : ''}`}>
        {isCollapsed ? (
            <Image src="/porang.png" alt="Fukumi Partner" width={35} height={35} className="object-contain" />

        ) : (
            <Image src="/fukumi-logo.png" alt="Fukumi Partner" width={110} height={35} className="object-contain" />
        )}
      </div>

      {/* Info User (Disembunyikan saat Collapsed) */}
      {!isCollapsed && (
        <div className="px-6 pb-2 mb-2 border-b border-gray-50 animate-fade-in-up">
            <p className="text-xs text-gray-400 font-medium">Halo,</p>
            <p className="text-sm font-bold text-gray-800 truncate" title={userName}>{userName}</p>
        </div>
      )}

      {/* Menu Items */}
      {/* FIX BUG SCROLL:
         - 'overflow-y-auto': Scroll vertikal jika menu panjang.
         - 'overflow-x-hidden': Mencegah scrollbar horizontal muncul.
      */}
      <nav className="flex-1 px-3 space-y-2 overflow-y-auto overflow-x-hidden py-4">
        {!isCollapsed && (
            <p className="px-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3 animate-fade-in-up">
                Menu Utama
            </p>
        )}
        
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.name : ''} 
              className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative
                ${isActive 
                  ? 'bg-primary text-white shadow-md shadow-green-200' 
                  : 'text-gray-500 hover:bg-green-50 hover:text-primary'}
                ${isCollapsed ? 'justify-center' : ''} 
              `}
            >
              <item.icon 
                size={22} 
                className={`flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary'}`} 
              />
              
              {/* Teks Menu */}
              {!isCollapsed && (
                  <span className="whitespace-nowrap overflow-hidden transition-all duration-300">
                      {item.name}
                  </span>
              )}

              {/* Tooltip saat Collapsed */}
              {isCollapsed && (
                <div className="absolute left-full ml-3 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-lg">
                    {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Sidebar (Logout) */}
      <div className={`p-4 border-t border-dashed border-gray-100 mt-auto transition-all ${isCollapsed ? 'flex justify-center px-2' : 'mx-4 mb-4'}`}>
        <button 
          onClick={handleLogout}
          title={isCollapsed ? "Keluar" : ""}
          className={`flex items-center gap-3 px-3 py-3 w-full text-sm font-medium text-red-500 bg-red-50/50 hover:bg-red-50 rounded-xl transition-colors
            ${isCollapsed ? 'justify-center w-auto aspect-square' : ''}`}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  );
}