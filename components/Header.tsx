'use client'

import { ShoppingCart } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useCart } from '@/app/(main)/cart/CartContext';
import { usePathname } from 'next/navigation';

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  // 3. Ambil data keranjang
  const { totalItems } = useCart();
  
  // 4. State untuk melacak apakah kita sudah di client
  const [isClient, setIsClient] = useState(false);

  // 5. useEffect HANYA berjalan di client
  useEffect(() => {
    setIsClient(true);
  }, []); // [] = jalankan sekali saat komponen "terpasang"

  const isActive = (path: string) => {
    // Untuk Homepage '/', harus cocok persis
    if (path === '/') {
      return pathname === '/';
    }
    // Untuk yang lain (misal '/shop'), cocok jika diawali dengan path tersebut
    // (supaya '/shop/detail-produk' tetap membuat menu 'Shop' aktif)
    return pathname.startsWith(path);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between py-4 px-6 relative">
        
        {/* 1. BAGIAN KIRI: LOGO */}
        <div className="flex-shrink-0">
            <Link href={"/"}>
                <Image src="/fukumi-logo.png" alt="Fukumi Logo" width={120} height={40} className="object-contain" />
            </Link>
        </div>

        {/* 2. BAGIAN TENGAH: MENU UTAMA (Desktop Only) */}
        <nav className="hidden md:flex items-center space-x-8 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <Link 
              href="/" 
              className={`font-medium text-lg transition-colors ${
                isActive('/') ? 'text-primary font-bold' : 'text-gray-800 hover:text-primary'
              }`}
            >
              Beranda
            </Link>
            <Link 
              href="/shop" 
              className={`font-medium text-lg transition-colors ${
                isActive('/shop') ? 'text-primary font-bold' : 'text-gray-800 hover:text-primary'
              }`}
            >
              Belanja
            </Link>
            <Link 
              href="/track" 
              className={`font-medium text-lg transition-colors ${
                isActive('/track') || isActive('/order') ? 'text-primary font-bold' : 'text-gray-800 hover:text-primary'
              }`}
            >
              Lacak Pesanan
            </Link>
        </nav>

        {/* 3. BAGIAN KANAN: CART & HAMBURGER */}
        <div className="flex items-center space-x-5">
            
            {/* Icon Cart / Keranjang */}
            <Link 
              href="/cart" 
              className={`relative group transition-colors ${
                isActive('/cart') ? 'text-primary' : 'text-gray-700 hover:text-primary'
              }`}
            >
                <ShoppingCart className={`h-6 w-6 ${isActive('/cart') ? 'text-primary' : 'text-gray-700'}`} />
                
                {/* 6. SOLUSI: Hanya render badge JIKA isClient true DAN totalItems > 0 */}
                {isClient && totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
            </Link>

            {/* Tombol Hamburger (Hanya muncul di Mobile) */}
            <div className="md:hidden">
                <button 
                className="text-gray-700 hover:text-primary focus:outline-none pt-1"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                {isMobileMenuOpen ? (
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                    </svg>
                )}
                </button>
            </div>
        </div>
      </div>

      {/* MOBILE MENU DROP DOWN */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t px-6 py-4 space-y-4 shadow-lg animate-in slide-in-from-top-5 duration-200">
            <Link 
              href="/" 
              className={`block font-medium ${
                isActive('/') ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'
              }`} 
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link 
              href="/shop" 
              className={`block font-medium ${
                isActive('/shop') ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'
              }`} 
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Shop
            </Link>
            <Link 
              href="/track" 
              className={`block font-medium ${
                isActive('/track') ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'
              }`} 
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Lacak Pesanan
            </Link>
        </div>
      )}
    </header>
  )
}

export default Header