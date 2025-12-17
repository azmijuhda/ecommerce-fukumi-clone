"use client";

import { useCart } from "@/app/(main)/cart/CartContext"; 
import Link from "next/link";
import { Trash2 } from "lucide-react";

export default function CartPage() {
  const { 
    cartItems, 
    removeItem,       
    decreaseQuantity, 
    addToCart,        
    clearCart, 
    totalPrice 
  } = useCart();

  return (
    // Ganti h-full menjadi min-h-screen agar layout pas jika keranjang kosong
    <div className="bg-white min-h-screen">

      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Keranjang Kamu</h2>
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-600">Keranjangmu masih kosong nih. Yuk pilih-pilih varian Fukumi dan tambahkan ke keranjang</p>
          ) : (
            <div>
              {/* Header Tabel - HANYA TAMPIL DI DESKTOP */}
              <div className="hidden md:grid md:grid-cols-5 gap-8 mb-4 border-b border-[#8e8e8e] pb-4">
                <div className="font-bold col-span-2">Produk</div>
                <div className="font-bold text-center">Harga</div>
                <div className="font-bold text-center">Jumlah</div>
                <div className="font-bold text-right">Total</div>
              </div>

              {/* Daftar Item Keranjang */}
              {cartItems.map((item) => (
                <div key={item.id}>
                  {/* =========================================== */}
                  {/* 3. TAMPILAN DESKTOP (Grid - disembunyikan di mobile) */}
                  {/* =========================================== */}
                  <div className="hidden md:grid md:grid-cols-5 gap-6 items-center mb-6 pb-1">
                    {/* Kolom 1 & 2: Produk */}
                    <div className="flex items-center col-span-2">
                      <img 
                        src={item.thumbnail_url}
                        alt={item.name} 
                        className="mr-4 w-[80px] h-[80px] object-cover rounded-md"
                      />
                      <div>
                        <span className="font-semibold text-gray-800">{item.name}</span>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-800 text-sm mt-1 block"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    {/* Kolom 3: Harga */}
                    <div className="text-gray-700 text-center">
                      Rp {item.price.toLocaleString()}
                    </div>

                    {/* Kolom 4: Kontrol Kuantitas */}
                    <div className="flex items-center justify-center space-x-3">
                      <button
                        onClick={() => decreaseQuantity(item.id)}
                        className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="font-medium text-lg text-gray-800">{item.quantity}</span>
                      <button
                        onClick={() => addToCart(item,1)}
                        className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>

                    {/* Kolom 5: Total per Item */}
                    <div className="text-gray-800 text-right font-semibold">
                      Rp {(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>

                  {/* ========================================= */}
                  {/* 4. TAMPILAN MOBILE (Flex - disembunyikan di desktop) */}
                  {/* ========================================= */}
                  <div className="md:hidden flex flex-row gap-4 mb-6 pb-1">
                    {/* Kolom Kiri: Gambar */}
                    <img 
                      src={item.thumbnail_url}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-md flex-shrink-0"
                    />
                    {/* Kolom Kanan: Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="font-semibold text-gray-800 line-clamp-2">{item.name}</span>
                        <p className="text-gray-700 text-sm mt-1">Rp {item.price.toLocaleString()}</p>
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        {/* Kontrol Kuantitas */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                          <span className="font-medium text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => addToCart(item,1)}
                            className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        {/* Tombol Remove (Hanya Ikon) */}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-500 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              ))}

              {/* ========================================= */}
              {/* 5. Bagian Total & Tombol Aksi (Diperbarui) */}
              {/* ========================================= */}
              <div className="mt-8 flex flex-col-reverse md:flex-row justify-between md:items-center">
                
                {/* Tombol Clear Cart (di kiri desktop, di bawah mobile) */}
                <div className="mt-6 md:mt-0 text-center md:text-left">
                  <button
                    onClick={clearCart}
                    // 6. UBAH STYLE: Tombol 'Clear Cart' jadi teks + ikon
                    className="flex items-center justify-center mx-auto md:mx-0 text-sm text-gray-500 hover:text-red-600 font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4 mr-1.5" />
                    Bersihkan keranjang
                  </button>
                </div>

                {/* Total & Checkout (di kanan desktop, di atas mobile) */}
                <div className="md:text-right">
                  <div className="text-2xl font-bold text-gray-800 mb-4">
                    Total: Rp {totalPrice.toLocaleString()}
                  </div>
                  <Link 
                    href="/checkout" 
                    // 7. UBAH STYLE: Tombol Checkout full-width di mobile
                    className="block w-full md:w-auto text-center bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded text-lg transition-colors"
                  >
                    Checkout
                  </Link>
                </div>

              </div>
            </div>
          )}
        </div>
      </section>      
    </div>
  );
}