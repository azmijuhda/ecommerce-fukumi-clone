'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/(main)/cart/CartContext';
import { ProductDetail } from '@/types';
import { ShoppingCart, ChevronRight, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface ProductDetailClientProps {
  product: ProductDetail;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(product.images[0] || '/pouch.jpeg');
  const [quantity, setQuantity] = useState(1);

  const handleQuantityChange = (amount: number) => {
    setQuantity((prev) => {
      const newQty = prev + amount;
      if (newQty < 1) return 1;
      if (newQty > product.stock) return product.stock;
      return newQty;
    });
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity} ${product.name} berhasil ditambahkan!`);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/checkout');
  };

  const formattedDescription = product.description
    .split('\n')
    .map((line, index) => (
      <p key={`desc-line-${index}`} className="mb-2">
        {line || <br />}
      </p>
    ));

  return (
    // Padding top untuk menghindari bentrok dengan Header
    <div className="bg-gray-50/50 min-h-screen pt-[90px] md:pt-[110px] pb-32 lg:pb-20">
      <div className="container mx-auto px-4 md:px-6">

        {/* Breadcrumb Navigation ala Premium Web */}
        <nav className="flex items-center text-sm text-gray-500 mb-8 font-medium">
          <Link href="/" className="hover:text-[#0E5B31] transition-colors">Beranda</Link>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <Link href="/shop" className="hover:text-[#0E5B31] transition-colors">Belanja</Link>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-900 truncate max-w-[150px] sm:max-w-none">{product.name}</span>
        </nav>

        {/* Layout 3 Kolom / Grid */}
        <div className="flex flex-col lg:flex-row lg:gap-10 xl:gap-14">

          {/* === KOLOM 1: GAMBAR (KIRI) === */}
          <div className="w-full lg:w-5/12 xl:w-1/2">
            <div className="sticky top-[100px]">
              {/* Gambar Utama */}
              <div className="bg-white rounded-3xl p-4 md:p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-4 flex items-center justify-center aspect-square group overflow-hidden">
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                />
              </div>

              {/* Thumbnails */}
              <div className="flex space-x-3 overflow-x-auto p-1 hide-scrollbar">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    onClick={() => setSelectedImage(image)}
                    className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden bg-white p-2 transition-all duration-300
                                ${selectedImage === image ? 'ring-2 ring-[#0E5B31] shadow-md' : 'border border-gray-200 hover:border-[#0E5B31]/50'}`}
                  >
                    <img src={image} alt={`thumbnail ${index + 1}`} className="w-full h-full object-contain mix-blend-multiply" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* === KOLOM 2: INFO PRODUK (TENGAH) === */}
          <div className="w-full lg:w-7/12 xl:w-1/2 mt-8 lg:mt-0 flex flex-col">
            <h1 className="text-2xl md:text-xl lg:text-2xl font-extrabold text-gray-900 leading-tight tracking-tight mb-2">
              {product.name}
            </h1>
            <p className="text-[#0E5B31] font-semibold text-sm md:text-base tracking-wide uppercase mb-6">
              Fukumi Official Store
            </p>

            <div className="mb-8">
              <span className="text-2xl md:text-2xl font-black text-gray-900 tracking-tighter">
                {product.price_formatted}
              </span>
            </div>

            {/* Badges Info (Pemanis Premium) */}
            <div className="flex flex-wrap gap-4 mb-10">
              <div className="flex items-center gap-2 bg-green-50 text-[#0E5B31] px-4 py-2 rounded-full text-sm font-semibold border border-green-100">
                <ShieldCheck size={18} />
                <span>Jaminan Kualitas 100%</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-full text-sm font-semibold border border-gray-200">
                <Truck size={18} />
                <span>Pengiriman Aman</span>
              </div>
            </div>

            {/* Deskripsi Produk */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex-grow">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
                Deskripsi Produk
                <div className="h-[2px] bg-gray-100 flex-grow"></div>
              </h3>
              <div className="text-gray-600 leading-relaxed text-sm md:text-base">
                {formattedDescription}
              </div>
            </div>
          </div>

          {/* === KOLOM 3: KARTU AKSI (KANAN) - HANYA DESKTOP === */}
          <div className="hidden lg:block w-[320px] flex-shrink-0 relative">
            <div className="sticky top-[100px] bg-white/80 backdrop-blur-xl rounded-3xl border border-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] p-6 z-10">
              <h3 className="font-extrabold text-gray-900 text-lg mb-6">Atur Pembelian</h3>

              {/* Kontrol Kuantitas Pill */}
              <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-full p-1.5 mb-6">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-40 transition-all"
                >
                  -
                </button>
                <span className="font-bold w-12 text-center text-gray-900 text-lg">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-40 transition-all"
                >
                  +
                </button>
              </div>

              <div className="flex justify-between items-center mb-6 pt-4 border-t border-gray-100">
                <span className="text-gray-500 font-medium">Subtotal</span>
                <span className="font-black text-2xl text-gray-900">
                  Rp {(product.price * quantity).toLocaleString('id-ID')}
                </span>
              </div>

              {/* Tombol Aksi */}
              <div className="flex flex-col space-y-3">
                <button
                  onClick={handleAddToCart}
                  className="flex justify-center items-center gap-2 bg-white text-[#0E5B31] border-2 border-[#0E5B31] font-bold py-3.5 px-4 rounded-full hover:bg-green-50 transition-colors shadow-sm"
                >
                  <ShoppingCart size={18} />
                  Masukkan Keranjang
                </button>
                <button
                  onClick={handleBuyNow}
                  className="bg-[#0E5B31] text-white font-bold py-3.5 px-4 rounded-full shadow-[0_8px_20px_rgba(14,91,49,0.3)] hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(14,91,49,0.4)] transition-all duration-300"
                >
                  Beli Langsung
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* === BOTTOM BAR - HANYA MOBILE (Glassmorphism Floating Dock) === */}
        <div className="lg:hidden fixed bottom-4 left-4 right-4 bg-white/85 backdrop-blur-xl border border-white shadow-[0_10px_40px_rgba(0,0,0,0.15)] rounded-2xl p-4 flex items-center justify-between gap-3 z-50">

          <div className="flex flex-col flex-shrink-0">
            <span className="text-xs text-gray-500 font-medium">Subtotal</span>
            <span className="font-black text-lg text-gray-900">Rp {(product.price * quantity).toLocaleString('id-ID')}</span>
          </div>

          <div className="flex gap-2 w-full justify-end">
            <button
              onClick={handleAddToCart}
              className="flex items-center justify-center bg-green-50 text-[#0E5B31] w-12 h-12 rounded-xl flex-shrink-0 border border-green-100"
              title="Masukan Keranjang"
            >
              <ShoppingCart size={20} />
            </button>
            <button
              onClick={handleBuyNow}
              className="bg-[#0E5B31] text-white font-bold py-3 px-6 rounded-xl flex-grow max-w-[160px] shadow-[0_8px_20px_rgba(14,91,49,0.3)]"
            >
              Beli Sekarang
            </button>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}