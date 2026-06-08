"use client";

import { useCart } from "@/app/(main)/cart/CartContext";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartPage() {
  const {
    cartItems,
    removeItem,
    decreaseQuantity,
    addToCart,
    clearCart,
    totalPrice
  } = useCart();

  // --- KONDISI KERANJANG KOSONG ---
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="bg-gray-50/60 min-h-screen pt-[120px] md:pt-[150px] pb-20 flex flex-col items-center justify-center text-center px-6">
        <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center text-gray-300 mb-6">
          <ShoppingBag size={48} />
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">Keranjang Masih Kosong</h2>
        <p className="text-gray-500 mb-8 max-w-md leading-relaxed text-sm md:text-base">
          Keranjangmu masih kosong nih. Yuk pilih-pilih varian Fukumi dan tambahkan ke keranjang!
        </p>
        <Link
          href="/shop"
          className="bg-[#0E5B31] text-white px-8 py-3.5 rounded-full font-bold shadow-[0_8px_20px_rgba(14,91,49,0.2)] hover:-translate-y-0.5 transition-all duration-300"
        >
          Belanja Sekarang
        </Link>
      </div>
    );
  }

  // --- KONDISI KERANJANG TERISI ---
  return (
    // Padding atas disesuaikan agar tidak tertutup fixed header
    <div className="bg-gray-50/60 min-h-screen pt-[100px] md:pt-[130px] pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">

        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">
          Keranjang Kamu <span className="text-gray-400 font-medium text-xl md:text-2xl ml-2">({cartItems.length} Produk)</span>
        </h1>

        {/* CONTAINER UTAMA (BENTUK CARD PREMIUM) */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-4 md:p-8">

          {/* Header Tabel - HANYA TAMPIL DI DESKTOP */}
          <div className="hidden md:grid md:grid-cols-5 gap-8 mb-4 border-b border-gray-100 pb-4 text-sm uppercase tracking-wider text-gray-500">
            <div className="font-bold col-span-2">Produk</div>
            <div className="font-bold text-center">Harga</div>
            <div className="font-bold text-center">Jumlah</div>
            <div className="font-bold text-right">Total</div>
          </div>

          {/* Daftar Item Keranjang */}
          <div className="divide-y divide-gray-50">
            {cartItems.map((item) => (
              <div key={item.id} className="py-6 first:pt-2 last:pb-2">

                {/* =========================================== */}
                {/* 3. TAMPILAN DESKTOP (Grid - disembunyikan di mobile) */}
                {/* =========================================== */}
                <div className="hidden md:grid md:grid-cols-5 gap-6 items-center">

                  {/* Kolom 1 & 2: Produk */}
                  <div className="flex items-center col-span-2 gap-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center p-2 flex-shrink-0">
                      <img src={item.thumbnail_url} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <div>
                      <Link href={`/shop/${item.slug}`} className="font-bold text-lg text-gray-900 hover:text-[#0E5B31] transition-colors line-clamp-2">
                        {item.name}
                      </Link>
                      <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 text-sm mt-1.5 flex items-center gap-1.5 transition-colors font-medium">
                        <Trash2 size={14} /> Hapus
                      </button>
                    </div>
                  </div>

                  {/* Kolom 3: Harga */}
                  <div className="text-gray-600 font-medium text-center">
                    Rp {item.price.toLocaleString('id-ID')}
                  </div>

                  {/* Kolom 4: Kontrol Kuantitas (Bentuk Pill Modern) */}
                  <div className="flex items-center justify-center">
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full p-1">
                      <button onClick={() => decreaseQuantity(item.id)} disabled={item.quantity <= 1} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-40 transition-all">
                        -
                      </button>
                      <span className="font-bold w-10 text-center text-gray-900 text-sm">{item.quantity}</span>
                      <button onClick={() => addToCart(item, 1)} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm transition-all">
                        +
                      </button>
                    </div>
                  </div>

                  {/* Kolom 5: Total per Item */}
                  <div className="text-[#0E5B31] text-right font-black text-lg">
                    Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                  </div>
                </div>

                {/* ========================================= */}
                {/* 4. TAMPILAN MOBILE (Flex - disembunyikan di desktop) */}
                {/* ========================================= */}
                <div className="md:hidden flex flex-row gap-4">
                  {/* Kolom Kiri: Gambar */}
                  <div className="w-24 h-24 bg-gray-50 rounded-2xl flex items-center justify-center p-2 flex-shrink-0">
                    <img src={item.thumbnail_url} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                  </div>

                  {/* Kolom Kanan: Info */}
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <Link href={`/shop/${item.slug}`} className="font-bold text-gray-900 line-clamp-2 hover:text-[#0E5B31]">
                        {item.name}
                      </Link>
                      <p className="text-gray-600 font-semibold text-sm mt-1">Rp {item.price.toLocaleString('id-ID')}</p>
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      {/* Kontrol Kuantitas Pill */}
                      <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full p-0.5">
                        <button onClick={() => decreaseQuantity(item.id)} disabled={item.quantity <= 1} className="w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-40 transition-all">
                          -
                        </button>
                        <span className="font-bold w-8 text-center text-gray-900 text-sm">{item.quantity}</span>
                        <button onClick={() => addToCart(item, 1)} className="w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm transition-all">
                          +
                        </button>
                      </div>

                      {/* Tombol Remove Minimalis */}
                      <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 p-2 rounded-full transition-colors border border-transparent hover:border-red-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* ========================================= */}
        {/* 5. Bagian Total & Tombol Aksi (Premium Card) */}
        {/* ========================================= */}
        <div className="mt-8 flex flex-col-reverse md:flex-row justify-between items-center gap-6 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">

          {/* Tombol Clear Cart */}
          <button onClick={clearCart} className="flex items-center justify-center text-sm text-gray-400 hover:text-red-600 font-bold transition-colors w-full md:w-auto py-3 md:py-0">
            <Trash2 className="w-4 h-4 mr-2" />
            Bersihkan Keranjang
          </button>

          {/* Total & Checkout */}
          <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
            <div className="text-center md:text-right w-full md:w-auto border-b md:border-b-0 border-gray-100 pb-4 md:pb-0 md:pr-6 md:border-r">
              <span className="text-sm text-gray-500 font-medium block mb-1">Total Belanja</span>
              <div className="text-2xl md:text-3xl font-black text-[#0E5B31]">
                Rp {totalPrice.toLocaleString('id-ID')}
              </div>
            </div>

            <Link
              href="/checkout"
              className="flex items-center justify-center gap-2 w-full md:w-auto bg-[#0E5B31] text-white font-bold py-4 px-8 rounded-2xl shadow-[0_8px_20px_rgba(14,91,49,0.2)] hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(14,91,49,0.3)] transition-all duration-300"
            >
              Lanjut Checkout
              <ArrowRight size={20} />
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}