import type { Metadata } from "next";
import { Exo_2, Geist_Mono } from "next/font/google";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "./cart/CartContext"; 
import { Suspense } from 'react';
import ReferralTracker from '@/components/ReferralTracker';
import { Toaster } from "react-hot-toast";

const exo2 = Exo_2({
  subsets: ["latin"],
  variable: "--font-sans",
  display: 'swap',
  weight: ['400', '500', '700'],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
});

export const metadata: Metadata = {
  // 1. Ini akan mengatur template judul
  title: {
    default: "Fukumi Official Store - Beras Porang, Beras Masa Depan", // Judul default (untuk Homepage)
    template: "%s | Fukumi Official Store", // Template untuk halaman lain (misal: "Keranjang | Fukumi Store")
  },
  description: "Beras Porang, Beras Masa Depan",
  
  // 2. Ini akan mengatur ikon website (Favicon)
  icons: {
    icon: '/favicon.ico', // Menggunakan logo Anda
    shortcut: '/favicon.ico', // Fallback ke favicon
    apple: '/favicon.png', // Untuk ikon di iPhone/iPad
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${exo2.variable} ${geistMono.variable}`}>
      <body className="flex flex-col min-h-screen">
        
        {/* --- BARIS TAMBAHAN 2 --- */}
        {/* Bungkus semua komponen di dalam Provider */}
        <CartProvider>
          <Toaster 
            position="top-center"
            toastOptions={{
              // Tentukan style default untuk toast 'success'
              success: {
                style: {                  
                  background: '#369d66',
                  color: '#ffffff',    
                },
                iconTheme: {
                  primary: '#ffffff',  
                  secondary: '#369d66',
                },
              },
              error: {
                style: {
                  background: '#DC2626',
                  color: '#ffffff',
                },
              },
            }}
          />
          <Suspense fallback={null}>
            <ReferralTracker />
          </Suspense>
          <Header />
          
          <main className="flex-1">
            {children}
          </main>
          
          <Footer />
        </CartProvider> {/* --- Penutup --- */}

      </body>
    </html>
  );
}