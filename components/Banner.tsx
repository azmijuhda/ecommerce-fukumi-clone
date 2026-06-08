'use client';

import { useState, useEffect } from "react";

const images = [
  { src: "/banner1.webp", alt: "Beras Porang, Sehat dan Praktis" },
  { src: "/banner2.webp", alt: "Fukumi untuk Gaya Hidup Sehat" },
];

function Banner() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative w-full h-[280px] sm:h-[350px] md:h-[500px] lg:h-[600px] overflow-hidden bg-gray-100">
      {images.map((img, index) => (
        <div
          key={index}
          // MENGUBAH bg-center MENJADI bg-[center_20%] agar gambar tidak terpotong kepalanya
          className={`absolute inset-0 w-full h-full bg-cover bg-[center_10%] transition-all duration-1000 ease-in-out transform
                        ${index === currentImageIndex ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}
          style={{ backgroundImage: `url(${img.src})` }}
          aria-label={img.alt}
        ></div>
      ))}

      <div className="absolute bottom-0 w-full h-32 md:h-48 bg-gradient-to-t from-gray-900/60 to-transparent z-10"></div>

      <div className="absolute bottom-16 md:bottom-24 left-1/2 transform -translate-x-1/2 flex space-x-2.5 z-20">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImageIndex(index)}
            className={`h-2 rounded-full transition-all duration-500 ease-out
                          ${index === currentImageIndex ? "w-10 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "w-2 bg-white/50 hover:bg-white/80 hover:w-4"}`}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </section>
  )
}

export default Banner;