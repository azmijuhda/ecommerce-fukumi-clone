'use client';

import { useState } from 'react';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';

export default function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // 1. DEFINISIKAN STATE COLLAPSED
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-[#F8F9FA] overflow-hidden">
      
      {/* 1. SIDEBAR WRAPPER */}
      <div className={`
        fixed inset-y-0 left-0 z-30 bg-white shadow-xl transform transition-all duration-300 ease-in-out
        md:relative md:translate-x-0 
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        
        /* LOGIKA LEBAR SIDEBAR (Responsive) */
        ${isCollapsed ? 'md:w-20' : 'md:w-64'} 
        ${!isMobileMenuOpen ? 'w-64' : ''} /* Mobile tetap lebar penuh jika dibuka */
      `}>
        {/* Pass state dan fungsi toggle ke component */}
        <DoctorSidebar 
            isCollapsed={isCollapsed} 
            toggleSidebar={() => setIsCollapsed(!isCollapsed)} 
        />
      </div>

      {/* Overlay Gelap (Mobile Only) */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 2. AREA KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        
        {/* Mobile Header (Sesuai kode terbaru Anda) */}
        <header className="bg-white/80 backdrop-blur-md shadow-sm p-4 flex items-center justify-between md:hidden flex-shrink-0 sticky top-0 z-10">
           <div className="flex justify-center items-center">
            <Image src="/fukumi-logo.png" alt="Fukumi Partner" width={110} height={35} className="object-contain" />
            <span className="text-xl font-bold text-gray-800 ml-2 text-primary">Healthcare</span>
          </div>
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 bg-gray-100 rounded-lg">
             {isMobileMenuOpen ? <X size={20}/> : <Menu size={20}/>}
           </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {children}
        </main>
      </div>
      
    </div>
  );
}