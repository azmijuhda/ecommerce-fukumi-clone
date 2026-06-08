import Products from "@/components/Products";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Produk Fukumi",
  description: "Belanja varian produk beras porang Fukumi untuk gaya hidup sehat yang praktis.",
};

export default function ShopPage() {
  return (
    // Tetap pertahankan pt agar tidak tertutup fixed header
    <div className="bg-gray-50/60 min-h-screen pt-[76px] md:pt-[84px] flex flex-col">

      {/* Banner Khusus Halaman Shop (Lebar sama dengan kontainer produk) */}
      <div className="container mx-auto px-4 md:px-6 mt-6 md:mt-8">
        <div className="w-full rounded-2xl overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.02)] border border-gray-100 bg-white">
          <img
            src="/banner_product.png"
            alt="Banner Produk Fukumi"
            // h-auto & object-contain memastikan gambar tampil full 100% tanpa terpotong
            className="w-full h-auto object-contain block"
          />
        </div>
      </div>

      {/* Katalog Produk (Efek -mt dihapus agar susunan rapi berurutan) */}
      <div className="flex-grow">
        <Products />
      </div>

    </div>
  );
}