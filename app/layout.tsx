import type { Metadata } from "next";
import { Exo_2, Geist_Mono } from "next/font/google";
import "./globals.css";

// 1. Import Header dan Footer Anda
import Header from "@/components/Header"; // Asumsi Header ada di 'components/Header'
import Footer from "@/components/Footer"; // Asumsi Footer ada di 'components/Footer'

// --- BARIS TAMBAHAN 1 ---
// Import Provider yang baru saja kita buat
import { CartProvider } from "./cart/CartContext"; 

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
  title: "Fukumi Website",
  description: "Beras Porang, Beras Masa Depan",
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