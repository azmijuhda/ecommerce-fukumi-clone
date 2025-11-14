"use client";

// Path import './CartContext' sudah benar karena berada di folder yang sama
import { useCart } from "./CartContext"; 
import Link from "next/link";

export default function CartPage() {
  // 1. Ambil fungsi-fungsi baru dari context
  const { 
    cartItems, 
    removeItem,       // <- Ganti dari removeFromCart
    decreaseQuantity, // <- Ini fungsi yang mengurangi 1
    addToCart,        // <- Ini fungsi yang menambah 1
    clearCart, 
    totalPrice 
  } = useCart();

  return (
    // Ganti h-full menjadi min-h-screen agar layout pas jika keranjang kosong
    <div className="bg-white min-h-screen">

      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Your Cart</h2>
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-600">Your cart is empty.</p>
          ) : (
            <div>
              {/* Header Tabel - sedikit diubah untuk 5 kolom */}
              <div className="hidden md:grid md:grid-cols-5 gap-8 mb-4 border-b pb-4">
                <div className="font-bold col-span-2">Product</div>
                <div className="font-bold text-center">Price</div>
                <div className="font-bold text-center">Quantity</div>
                <div className="font-bold text-right">Total</div>
              </div>

              {/* Daftar Item Keranjang */}
              {cartItems.map((item) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center mb-6 border-b pb-6">
                  
                  {/* Kolom 1 & 2: Produk */}
                  <div className="flex items-center col-span-2">
                    {/* 2. Ganti 'item.image' dengan 'item.thumbnail_url' */}
                    <img 
                      src={item.thumbnail_url} // <- Sesuai data API
                      alt={item.name} 
                      className="mr-4 w-[80px] h-[80px] object-cover rounded-md"
                    />
                    <div>
                      <span className="font-semibold text-gray-800">{item.name}</span>
                      {/* 3. Tombol 'Remove' sekarang memanggil 'removeItem' */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-800 text-sm mt-1 block"
                      >
                        Remove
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
                      disabled={item.quantity <= 1} // Nonaktifkan jika kuantitas 1
                    >
                      -
                    </button>
                    <span className="font-medium text-lg text-gray-800">{item.quantity}</span>
                    <button
                      onClick={() => addToCart(item)} // addToCart akan menambah 1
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
              ))}

              {/* Bagian Total & Tombol Aksi */}
              <div className="mt-8 flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <button
                    onClick={clearCart}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Clear Cart
                  </button>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-800 mb-4">
                    Total: Rp {totalPrice.toLocaleString()}
                  </div>
                  <Link 
                    href="/checkout" 
                    className="ml-4 bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded text-lg transition-colors"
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