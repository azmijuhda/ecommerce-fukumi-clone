'use client'; // 1. Wajib ditambahkan agar hooks (useState, useEffect) bisa berjalan

import { useState, useEffect } from "react";
// 1. Import Image dihapus untuk memperbaiki error kompilasi

// Array gambar (konstan) boleh tetap di luar
const images = [
    { src: "/banner1.webp", alt: "Beras Porang, Sehat dan Praktis" },
    { src: "/banner2.webp", alt: "Fukumi untuk Gaya Hidup Sehat" },
    // Anda bisa tambahkan gambar lain di sini jika perlu
    // { src: "/banner3.webp", alt: "Nikmati Kelezatan Beras Porang" },
  ];


function Banner() {
  // 2. FIX: Panggil useState di DALAM badan fungsi component
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // 3. Tambahkan kembali useEffect agar slider berjalan OTOMATIS
  useEffect(() => {
    const interval = setInterval(() => {
      // Logika untuk ganti gambar
      setCurrentImageIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000); // Ganti setiap 5 detik

    // Membersihkan interval saat komponen tidak lagi ditampilkan
    return () => clearInterval(interval);
  }, []); // [] artinya effect ini hanya berjalan sekali saat komponen dimuat


  return (
    // 4. GANTI TINGGI TETAP: h-[500px] diubah menjadi aspect-ratio
    //    Kita gunakan rasio 3:1 (aspect-[3/1]) yang umum untuk banner.
    //    Ini MENCAPAI TUJUAN Anda (tinggi responsif).
    <section className="relative w-full aspect-[16/9] overflow-hidden">
        {images.map((img, index) => (
          // 5. KEMBALI menggunakan div dengan backgroundImage untuk menghindari error
          //    Tingginya akan tetap responsif karena parent-nya menggunakan aspect-ratio.
          <div
            key={index}
            className={`absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-1000 ease-in-out
                        ${index === currentImageIndex ? "opacity-100" : "opacity-0"}`}
            style={{ backgroundImage: `url(${img.src})` }}
            aria-label={img.alt}
          ></div>
        ))}

        {/* Bagian teks dan tombol "Shop Now" telah dihapus */}

        {/* Indikator Slider */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-3 h-3 rounded-full bg-white transition-all duration-300
                          ${index === currentImageIndex ? "bg-opacity-100 scale-125" : "bg-opacity-50 hover:bg-opacity-75"}`}
              aria-label={`Go to slide ${index + 1}`}
            ></button>
          ))}
        </div>
      </section>
  )
}

export default Banner