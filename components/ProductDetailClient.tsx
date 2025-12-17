'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/(main)/cart/CartContext';
import { ProductDetail } from '@/types';
import { ShoppingCart, Share2, Heart, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

// Terima data produk dari Server Component
interface ProductDetailClientProps {
  product: ProductDetail;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  
  // State untuk melacak gambar yang sedang dipilih
  const [selectedImage, setSelectedImage] = useState(product.images[0] || '/pouch.jpeg');
  
  // State untuk jumlah barang
  const [quantity, setQuantity] = useState(1);

  // Fungsi untuk menambah/mengurangi kuantitas
  const handleQuantityChange = (amount: number) => {
    setQuantity((prev) => {
      const newQty = prev + amount;
      if (newQty < 1) return 1; // Minimal 1
      if (newQty > product.stock) return product.stock; // Maksimal stok
      return newQty;
    });
  };

  // Fungsi untuk tombol "+ Keranjang"
  const handleAddToCart = () => {
    addToCart(product, quantity); // Gunakan fungsi baru dari CartContext
    toast.success(`${quantity} ${product.name} berhasil ditambahkan!`);
  };

  // Fungsi untuk tombol "Beli Langsung"
  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/checkout'); // Langsung arahkan ke checkout
  };
  
  // Format deskripsi (mengganti \n menjadi <p> atau <br>)
  const formattedDescription = product.description
    .split('\n')
    .map((line, index) => (
      <p key={`desc-line-${index}`} className="mb-2">
        {line || <br />} {/* Tampilkan <br> jika baris kosong */}
      </p>
    ));

  return (
    <div className="bg-white py-8 md:py-12">
      <div className="container mx-auto px-4">
        {/* Layout 3 kolom untuk Desktop */}
        <div className="flex flex-col lg:flex-row lg:gap-8">
          
          {/* === KOLOM 1: GAMBAR (KIRI) === */}
          <div className="w-full lg:w-2/5">
            {/* 1. Pindahkan 'sticky top-28' ke div parent ini */}
            <div className="sticky top-28">
              
              {/* 2. Hapus 'sticky' dari div gambar utama ini */}
              <div className="bg-gray-100 rounded-lg overflow-hidden">
                <img 
                  src={selectedImage} 
                  alt={product.name} 
                  className="w-full aspect-square object-cover" 
                />
              </div>

              {/* 3. Thumbnails SEKARANG BERADA DI DALAM div sticky */}
              <div className="flex space-x-2 mt-4 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={image} // Key-nya sudah benar
                    onClick={() => setSelectedImage(image)}
                    className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all
                                ${selectedImage === image ? 'border-primary' : 'border-gray-200 hover:border-gray-400'}`}
                  >
                    <img src={image} alt={`thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div> {/* <-- Penutup div sticky */}
          </div>

          {/* === KOLOM 2: INFO PRODUK (TENGAH) === */}
          <div className="w-full lg:w-3/5 mt-6 lg:mt-0">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{product.name}</h1>
            {/* <div className="flex items-center space-x-2 mt-2 text-sm text-gray-500">
              <span>Terjual 10 rb+</span>
              <span className="text-gray-300">|</span>
              <span>⭐ 5 (3.753 rating)</span>
            </div> */}
            <div className="mt-4">
              <span className="text-3xl font-bold text-gray-900">{product.price_formatted}</span>
              {/* <span className="text-gray-400 line-through ml-2">Rp210.000</span> */}
            </div>

            <div className="pt-4">
              {/* Tabs */}
              <div className="flex">
                <span className="py-2 px-4 border-b-2 border-primary text-primary font-semibold cursor-pointer">
                  Detail Produk
                </span>
                {/* <span className="py-2 px-4 text-gray-500 cursor-pointer hover:text-gray-700">
                  Spesifikasi
                </span> */}
              </div>
              <div className="mt-4 text-gray-700 leading-relaxed">
                {/* Render deskripsi yang sudah diformat */}
                {formattedDescription}
              </div>
            </div>
          </div>

          {/* === KOLOM 3: KARTU AKSI (KANAN) - HANYA DESKTOP === */}
          <div className="hidden lg:block w-full lg:w-[300px] flex-shrink-0">
            <div className="rounded-lg border border-[#8e8e8e] shadow-lg p-6 sticky top-28">
              <h3 className="font-bold text-lg mb-4">Jumlah</h3>
              {/* <div className="flex items-center space-x-2 mb-4">
                <span className="font-semibold text-gray-700">POUCH</span>
              </div> */}
              
              {/* Kontrol Kuantitas */}
              <div className="flex items-center space-x-3 border border-[#8e8e8e] w-fit p-1 rounded-lg">
                <button 
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-8 h-8 text-lg text-gray-500 disabled:opacity-40"
                >
                  -
                </button>
                <span className="font-bold w-12 text-center text-lg">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                  className="w-8 h-8 text-lg text-primary disabled:opacity-40"
                >
                  +
                </button>
              </div>
              {/* <p className="text-sm text-gray-500 mt-2">Stok: <span className="font-semibold text-gray-700">{product.stock}</span></p> */}

              <div className="flex justify-between items-center mt-6 mb-4">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-bold text-xl text-gray-900">
                  Rp {(product.price * quantity).toLocaleString()}
                </span>
              </div>

              {/* Tombol Aksi */}
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={handleAddToCart}
                  className="flex justify-center items-center gap-2 bg-white text-primary border border-primary font-bold py-2 px-4 rounded-lg hover:bg-green-50 transition-colors"
                >
                  <ShoppingCart size={20} />
                  + Keranjang
                </button>
                <button 
                  onClick={handleBuyNow}
                  className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Beli Langsung
                </button>
              </div>

              {/* Tombol Bantuan */}
              {/* <div className="flex justify-center space-x-4 mt-6 text-sm text-gray-500">
                <button className="flex items-center gap-1 hover:text-primary"><MessageCircle size={16}/> Chat</button>
                <button className="flex items-center gap-1 hover:text-primary"><Heart size={16}/> Wishlist</button>
                <button className="flex items-center gap-1 hover:text-primary"><Share2 size={16}/> Share</button>
              </div> */}
            </div>
          </div>
        </div>

        {/* === BOTTOM BAR - HANYA MOBILE === */}
        <div className="lg:hidden h-24"> {/* Spacer agar konten tidak tertutup bar */}
        </div>
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)] p-4 flex space-x-3 z-40">
          {/* <button className="w-1/4 flex justify-center items-center border rounded-lg py-3 hover:bg-gray-50">
            <MessageCircle size={20} className="text-gray-600"/>
          </button> */}
          <button 
            onClick={handleAddToCart}
            className="w-1/2 bg-white text-primary border border-primary font-bold py-3 rounded-lg hover:bg-green-50"
          >
            + Keranjang
          </button>
          <button 
            onClick={handleBuyNow}
            className="w-1/2 bg-primary text-white font-bold py-3 rounded-lg hover:bg-primary-dark"
          >
            Beli Langsung
          </button>
        </div>
      </div>
    </div>
  );
}