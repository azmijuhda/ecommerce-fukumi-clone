"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "../cart/CartContext";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import apiClient from "@/lib/api"; // Pastikan Anda sudah membuat file ini

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart } = useCart();
  const router = useRouter();

  // 1. State untuk menampung data form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 2. Fungsi untuk submit order
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setIsLoading(true);
    setError(null);

    // 3. Ambil kode referral dari cookie yang kita simpan
    const referralCode = Cookies.get("fukumi_ref") || null;

    // 4. Format item keranjang sesuai kebutuhan API Backend
    const orderItems = cartItems.map(item => ({
      product_id: item.id,
      quantity: item.quantity,
      price_at_purchase: item.price,
    }));

    // 5. Buat payload lengkap untuk dikirim ke Laravel
    const payload = {
      // Data Customer
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      // Data Alamat (Sederhana, nanti bisa dikembangkan dengan RajaOngkir)
      shipping_address_line: address,
      shipping_city: "Surabaya", // Contoh
      shipping_province: "Jawa Timur", // Contoh
      shipping_postal_code: "60111", // Contoh
      
      // Data Order
      items: orderItems,
      referral_code: referralCode,

      // Data Keuangan (Contoh)
      subtotal_amount: totalPrice,
      shipping_cost: 0, // TODO: Integrasi biaya ongkir
      payment_gateway_fee: 4500, // Contoh biaya DOKU
      grand_total_amount: totalPrice + 0 + 4500,
    };

    try {
      // 6. Kirim ke API Backend Laravel
      // (Ini adalah endpoint '/order' yang kita buat di OrderController.php)
      await apiClient.post('/order', payload);

      // 7. Jika sukses
      alert("Order berhasil dibuat!");
      clearCart(); // Kosongkan keranjang di localStorage
      router.push('/'); // Arahkan kembali ke Home

    } catch (err: any) {
      console.error("Gagal membuat order:", err);
      setError(err.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Checkout</h2>
          
          {/* 8. Gunakan <form onSubmit=...> */}
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 md:grid-cols-2 gap-16">
            
            {/* Kolom Kiri: Form Alamat */}
            <div>
              <h3 className="text-xl font-bold mb-4">Shipping Information</h3>
              <div className="mb-4">
                <label htmlFor="name" className="block text-gray-700 font-bold mb-2">Name</label>
                <input 
                  type="text" id="name" required
                  className="w-full px-3 py-2 border rounded-lg" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="email" className="block text-gray-700 font-bold mb-2">Email</label>
                <input 
                  type="email" id="email" required
                  className="w-full px-3 py-2 border rounded-lg"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="phone" className="block text-gray-700 font-bold mb-2">Phone Number</label>
                <input 
                  type="tel" id="phone" required
                  className="w-full px-3 py-2 border rounded-lg"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="address" className="block text-gray-700 font-bold mb-2">Address</label>
                <textarea 
                  id="address" rows={4} required
                  className="w-full px-3 py-2 border rounded-lg"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                ></textarea>
              </div>
            </div>
            
            {/* Kolom Kanan: Ringkasan Order */}
            <div>
              <h3 className="text-xl font-bold mb-4">Your Order</h3>
              <div className="space-y-4 mb-8">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex items-center">
                      <img 
                        src={item.thumbnail_url} 
                        alt={item.name}
                        className="w-16 h-16 rounded-md object-cover mr-4"
                      />
                      <div>
                        <span className="font-bold">{item.name}</span>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <div>Rp {(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              {/* Rincian Total */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span>Rp {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Shipping</span>
                  <span>Rp 0</span>
                </div>
                <div className="flex justify-between items-center text-gray-600">
                  <span>Payment Fee (Est.)</span>
                  <span>Rp 4,500</span>
                </div>
                <div className="mt-4 flex justify-between items-center font-bold text-xl border-t pt-2">
                  <span>Total</span>
                  <span>Rp {(totalPrice + 4500).toLocaleString()}</span>
                </div>
              </div>

              {/* Tampilkan error jika ada */}
              {error && (
                <div className="my-4 text-center text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                // 9. Gunakan warna 'primary' dan atur 'disabled' state
                className="mt-8 w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-8 rounded-full transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing..." : "Place Order"}
              </button>
            </div>
          </form>

        </div>
      </section>
    </div>
  );
}