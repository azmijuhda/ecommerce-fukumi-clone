"use client";

// Menggunakan <img> HTML biasa, bukan next/image
// import Image from "next/image"; 
import { useCart } from "./CartContext"; // Path di-asumsikan di ../CartContext
import Link from "next/link";

export default function CartPage() {
  // Ambil 'totalPrice' langsung dari context
  const { cartItems, removeFromCart, clearCart, totalPrice } = useCart();

  return (
    // FIX: Tambahkan h-full untuk meregangkan div putih ini
    <div className="bg-white h-full">

      {/* Cart Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Your Cart</h2>
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-600">Your cart is empty.</p>
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div className="font-bold">Product</div>
                <div className="font-bold">Price</div>
                <div className="font-bold">Quantity</div>
                <div className="font-bold">Total</div>
              </div>
              {cartItems.map((item) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-4 gap-8 items-center mb-4">
                  <div className="flex items-center">
                    {/* FIX: Menggunakan tag <img> standar */}
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      width={80} 
                      height={80} 
                      className="mr-4 w-[80px] h-[80px] object-cover" 
                    />
                    <span>{item.name}</span>
                  </div>
                  <div>Rp {item.price.toLocaleString()}</div>
                  <div>{item.quantity}</div>
                  <div>Rp {(item.price * item.quantity).toLocaleString()}</div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="mt-8 flex justify-end items-center">
                <span className="text-xl font-bold">Total: Rp {totalPrice.toLocaleString()}</span>
                <button
                  onClick={() => clearCart()}
                  className="ml-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                >
                  Clear Cart
                </button>
                {/* FIX: Menggunakan kelas bg-primary yang konsisten */}
                <Link 
                  href="/checkout" 
                  className="ml-4 bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded"
                >
                  Checkout
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>      
    </div>
  );
}