"use client";

import Banner from "@/components/Banner";
import Products from "@/components/Products";
import { Leaf, Clock, ShieldCheck, HeartPulse } from "lucide-react";

export default function HomePage() {
  return (
    // Menghapus 'pb-20' di sini agar Footer bisa menempel sempurna dengan section di atasnya
    <div className="bg-gray-50/60 min-h-screen pt-[72px] md:pt-[72px] flex flex-col">

      {/* 1. BANNER */}
      <Banner />

      {/* 2. 4 IKON KEUNGGULAN PRODUK */}
      <section className="relative z-30 -mt-12 md:-mt-16 mb-8 md:mb-16">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-center">

            <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-[#0E5B31]/10 text-[#0E5B31] rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-[#0E5B31] group-hover:text-white transition-colors duration-300">
                <Leaf className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <h4 className="font-extrabold text-gray-800 text-sm md:text-base mb-1">100% Porang Alami</h4>
              <p className="text-xs text-gray-500 font-medium">Sumber serat berkualitas</p>
            </div>

            <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-[#0E5B31]/10 text-[#0E5B31] rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-[#0E5B31] group-hover:text-white transition-colors duration-300">
                <Clock className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <h4 className="font-extrabold text-gray-800 text-sm md:text-base mb-1">Sangat Praktis</h4>
              <p className="text-xs text-gray-500 font-medium">Hanya seduh air panas</p>
            </div>

            <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-[#0E5B31]/10 text-[#0E5B31] rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-[#0E5B31] group-hover:text-white transition-colors duration-300">
                <HeartPulse className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <h4 className="font-extrabold text-gray-800 text-sm md:text-base mb-1">Rendah Kalori</h4>
              <p className="text-xs text-gray-500 font-medium">Cocok untuk diet sehat</p>
            </div>

            <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-[#0E5B31]/10 text-[#0E5B31] rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-[#0E5B31] group-hover:text-white transition-colors duration-300">
                <ShieldCheck className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <h4 className="font-extrabold text-gray-800 text-sm md:text-base mb-1">Kualitas Terjamin</h4>
              <p className="text-xs text-gray-500 font-medium">Sertifikasi & Halal</p>
            </div>

          </div>
        </div>
      </section>

      {/* 3. KATALOG PRODUK */}
      <div className="flex-grow">
        <Products />
      </div>

      {/* 4. VIDEO CARA PENYAJIAN (DIUBAH KE TEMA TERANG + SHADOW HIJAU) */}
      <section className="py-24 bg-white border-t border-gray-100 relative overflow-hidden mt-10">

        {/* Latar artistik halus (opsional) */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-green-50/50 rounded-full blur-[100px] pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-green-50/50 rounded-full blur-[80px] pointer-events-none -translate-x-1/3 translate-y-1/3"></div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <span className="text-sm font-bold tracking-wider text-[#0E5B31] uppercase mb-3 block">Panduan Cepat</span>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6 text-gray-900">Cara Penyajian Fukumi</h2>
          <p className="mb-14 text-gray-500 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Tidak perlu dimasak di *rice cooker*. Cukup tuang air panas takaran pas, tutup rapat, dan tunggu beberapa menit. Nasi porang Fukumi siap dinikmati di mana saja!
          </p>

          {/* Iframe Container sekarang memiliki bayangan hijau halus memancar keluar */}
          <div className="relative max-w-4xl mx-auto aspect-video rounded-3xl overflow-hidden shadow-[0_20px_60px_-15px_rgba(14,91,49,0.3)] border border-gray-100 bg-black">
            <iframe
              className="absolute top-0 left-0 w-full h-full"
              src="https://www.youtube.com/embed/u7IU3nKgm4w?start=11"
              title="Cara Penyajian Fukumi"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </section>

    </div>
  );
}