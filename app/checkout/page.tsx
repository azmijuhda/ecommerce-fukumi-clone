"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "../cart/CartContext";

export default function CheckoutPage() {
  const { cartItems, totalPrice } = useCart();

  return (
    <div className="bg-white">

      {/* Checkout Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Checkout</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div>
              <h3 className="text-xl font-bold mb-4">Shipping Information</h3>
              <form>
                <div className="mb-4">
                  <label htmlFor="name" className="block text-gray-700 font-bold mb-2">Name</label>
                  <input type="text" id="name" className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-gray-700 font-bold mb-2">Email</label>
                  <input type="email" id="email" className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-4">
                  <label htmlFor="phone" className="block text-gray-700 font-bold mb-2">Phone Number</label>
                  <input type="tel" id="phone" className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-4">
                  <label htmlFor="address" className="block text-gray-700 font-bold mb-2">Address</label>
                  <textarea id="address" className="w-full px-3 py-2 border rounded-lg"></textarea>
                </div>
              </form>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Your Order</h3>
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center mb-4">
                  <div>
                    <span className="font-bold">{item.name}</span> x {item.quantity}
                  </div>
                  <div>Rp {(item.price * item.quantity).toLocaleString()}</div>
                </div>
              ))}
              <div className="mt-8 flex justify-between items-center font-bold text-xl">
                <span>Total</span>
                <span>Rp {totalPrice.toLocaleString()}</span>
              </div>
              <button className="mt-8 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full">
                Place Order
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
