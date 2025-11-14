'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Tentukan bentuk (interface) dari data produk Anda
// Ini harus sama dengan data 'products' di Product.tsx
interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
}

// Tentukan bentuk (interface) dari item di keranjang (ada 'quantity')
interface CartItem extends Product {
  quantity: number;
}

// Tentukan bentuk (interface) dari Context yang akan dibagikan
interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  totalPrice: number;
}

// 1. Buat Context-nya
// Ini adalah "cetakan" untuk botol datanya
const CartContext = createContext<CartContextType | undefined>(undefined);

// 2. Buat Provider-nya
// Ini adalah "pabrik" yang membuat dan mengisi botolnya
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // (Sesuai kode Anda, ini bagus untuk debugging)
  useEffect(() => {
    console.log(cartItems);
  }, [cartItems]);

  const addToCart = (product: Product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };

  // (Logika "kurangi 1 / hapus jika sisa 1" dari Anda)
  const removeFromCart = (productId: number) => {
    setCartItems((prevItems) =>
      prevItems.reduce((acc, item) => {
        if (item.id === productId) {
          if (item.quantity > 1) {
            acc.push({ ...item, quantity: item.quantity - 1 });
          }
        } else {
          acc.push(item);
        }
        return acc;
      }, [] as CartItem[])
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // (totalPrice sekarang dihitung di sini, bagus!)
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};


// 3. Buat Hook (useCart)
// (Sesuai kode Anda)
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};