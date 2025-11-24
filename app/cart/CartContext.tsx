'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
// 1. Impor tipe data global yang sudah kita buat
import { Product, CartItem, ProductDetail } from '@/types'; 
import toast from 'react-hot-toast';

// 2. Definisikan ulang tipe Context dengan fungsi yang lebih jelas
interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product | ProductDetail, quantity: number) => void;
  decreaseQuantity: (productId: number) => void; // Mengurangi 1
  removeItem: (productId: number) => void; // Menghapus item (berapapun jumlahnya)
  clearCart: () => void;
  totalPrice: number;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// 3. Fungsi untuk mengambil data awal dari localStorage
const getInitialCart = (): CartItem[] => {
  // Cek apakah kode berjalan di browser
  if (typeof window === 'undefined') {
    return [];
  }
  
  const storedCart = localStorage.getItem('fukumi_cart');
  if (storedCart) {
    try {
      return JSON.parse(storedCart);
    } catch (e) {
      console.error("Gagal parse keranjang dari localStorage", e);
      return [];
    }
  }
  return [];
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  // 4. Gunakan fungsi tadi sebagai state awal
  const [cartItems, setCartItems] = useState<CartItem[]>(getInitialCart());

  // 5. EFEK: Simpan ke localStorage setiap kali cartItems berubah
  useEffect(() => {
    // Hanya simpan ke localStorage jika di browser
    if (typeof window !== 'undefined') {
      localStorage.setItem('fukumi_cart', JSON.stringify(cartItems));
    }
    console.log(cartItems);
  }, [cartItems]);

  // Fungsi menambah 1 (atau menambah item baru)
  const addToCart = (product: Product | ProductDetail, quantity: number) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      
      if (existingItem) {
        // Jika ada, tambah quantity
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity } // Tambah sebanyak 'quantity'
            : item
        );
      }
      
      // Jika baru, tambahkan ke array
      // Kita perlu pastikan data yg disimpan adalah format 'Product' (dengan thumbnail_url)
      let thumbnail: string;
      if ('thumbnail_url' in product) {
        thumbnail = product.thumbnail_url; // Tipe Product
      } else {
        thumbnail = product.images[0] || ''; // Tipe ProductDetail
      }

      const productToAdd: CartItem = {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        price_formatted: product.price_formatted,
        stock: product.stock,
        weight_gram: product.weight_gram,
        thumbnail_url: thumbnail,
        quantity: quantity, // Set kuantitas awal
      };

      return [...prevItems, productToAdd];
    });
  };

  // 7. FUNGSI BARU: Mengurangi 1 (logic dari 'removeFromCart' Anda)
  const decreaseQuantity = (productId: number) => {
    setCartItems((prevItems) =>
      prevItems.reduce((acc, item) => {
        if (item.id === productId) {
          if (item.quantity > 1) {
            acc.push({ ...item, quantity: item.quantity - 1 }); // Kurangi 1
          }
          // Jika sisa 1, jangan push (otomatis terhapus)
        } else {
          acc.push(item);
        }
        return acc;
      }, [] as CartItem[])
    );
  };

  // 8. FUNGSI BARU: Menghapus item dari keranjang (Tombol 'Remove' di cart page)
  const removeItem = (productId: number) => {
    setCartItems((prevItems) => 
      prevItems.filter(item => item.id !== productId)
    );
    toast.success("1 produk telah dihapus");
  };

  const clearCart = () => {
    setCartItems([]);
    // 9. Hapus juga dari localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fukumi_cart');
    }
  };

  // Hitung total harga
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Hitung total item (untuk di Header)
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider 
      value={{ 
        cartItems, 
        addToCart, 
        decreaseQuantity, // Ganti nama
        removeItem, // Fungsi baru
        clearCart, 
        totalPrice,
        totalItems 
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};