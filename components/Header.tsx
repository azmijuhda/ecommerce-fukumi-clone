'use client'

import { ShoppingCart, Menu, X } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useCart } from '@/app/(main)/cart/CartContext';
import { usePathname } from 'next/navigation';

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false); // Deteksi scroll untuk efek glassmorphism
  const pathname = usePathname();
  const { totalItems } = useCart();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);

    // Event listener untuk mengubah tampilan header saat di-scroll
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled
          ? 'bg-white/85 backdrop-blur-md shadow-sm border-b border-gray-100'
          : 'bg-white/60 backdrop-blur-sm border-b border-transparent'
        }`}
    >
      <div className="container mx-auto flex items-center justify-between py-4 px-6 relative">

        {/* BAGIAN KIRI: LOGO */}
        <div className="flex-shrink-0">
          <Link href={"/"} className="block transition-transform hover:scale-105 duration-300">
            <Image src="/fukumi-logo.png" alt="Fukumi Logo" width={110} height={36} className="object-contain" priority />
          </Link>
        </div>

        {/* BAGIAN TENGAH: MENU UTAMA (Desktop Only) */}
        <nav className="hidden md:flex items-center space-x-10 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
          {[
            { name: 'Beranda', path: '/' },
            { name: 'Belanja', path: '/shop' },
            { name: 'Lacak Pesanan', path: '/track' },
          ].map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`text-sm font-medium tracking-wide transition-all duration-300 relative group ${isActive(item.path) ? 'text-primary' : 'text-gray-600 hover:text-primary'
                }`}
            >
              {item.name}
              {/* Animasi Underline ala website premium */}
              <span className={`absolute -bottom-1.5 left-0 h-[2px] bg-primary transition-all duration-300 ${isActive(item.path) ? 'w-full' : 'w-0 group-hover:w-full'
                }`}></span>
            </Link>
          ))}
        </nav>

        {/* BAGIAN KANAN: CART & HAMBURGER */}
        <div className="flex items-center space-x-4 md:space-x-6">

          {/* Icon Cart */}
          <Link
            href="/cart"
            className={`relative group p-2 rounded-full transition-all duration-300 ${isActive('/cart') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100 hover:text-primary'
              }`}
          >
            <ShoppingCart className="h-5 w-5 md:h-6 md:w-6 transition-transform group-hover:scale-110 duration-300" />

            {isClient && totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md animate-in zoom-in duration-300">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Tombol Hamburger (Mobile) */}
          <div className="md:hidden">
            <button
              className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors focus:outline-none"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU DROP DOWN */}
      <div className={`md:hidden absolute w-full bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xl transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
        }`}>
        <div className="px-6 py-5 flex flex-col space-y-4">
          {[
            { name: 'Beranda', path: '/' },
            { name: 'Belanja', path: '/shop' },
            { name: 'Lacak Pesanan', path: '/track' },
          ].map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`text-base font-medium transition-colors ${isActive(item.path) ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'
                }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}

export default Header