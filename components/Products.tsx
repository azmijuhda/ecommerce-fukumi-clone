'use client'; 

import { useCart } from "@/app/(main)/cart/CartContext"; 
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"; // 1. Import hook
import apiClient from "@/lib/api"; // 2. Import API client
import { Product, PaginatedResponse } from "@/types"; // 3. Import tipe data
import Link from "next/link";
import { ShoppingCart } from "lucide-react";

// HAPUS: const products: Product[] = [...]; (data hardcoded dihapus)

function Products() {
  const router = useRouter();
  const { addToCart } = useCart();

  // 4. Buat state untuk menampung produk dari API
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 5. Gunakan useEffect untuk fetch data saat komponen dimuat
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        // Panggil API Laravel kita
        const response = await apiClient.get<PaginatedResponse<Product>>('/products');
        setProducts(response.data.data); // Ambil data produk
      } catch (err) {
        console.error("Gagal mengambil produk:", err);
        setError("Gagal memuat produk. Coba lagi nanti.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []); // [] = jalankan sekali saat mount

  const handleAddToCart = (product: Product) => {
    // Logika addToCart Anda sudah benar,
    // bedanya 'product' sekarang berasal dari state
    addToCart(product, 1); 
    router.push("/cart");
  };

  // 6. Tampilkan status loading atau error
  if (isLoading) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-600">Loading products...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </section>
    );
  }

  // 7. Render produk (kode map Anda sudah benar)
  return (
    <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Semua Produk</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden group">
                
                {/* 2. Tambahkan Link di Gambar */}
                <Link href={`/shop/${product.slug}`}>
                  <div className="overflow-hidden"> {/* Wrapper untuk zoom effect */}
                    <img 
                      src={product.thumbnail_url} 
                      alt={product.name} 
                      className="w-full aspect-[1/1] object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </Link>

                <div className="p-6">
                  {/* 3. Tambahkan Link di Nama Produk */}
                  <Link href={`/shop/${product.slug}`}>
                    <h3 className="text-xl font-bold text-gray-800 hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xl font-bold text-primary">
                      {product.price_formatted}
                    </span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="flex justify-center items-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded"
                    >
                      <ShoppingCart size={20} />
                      + Keranjang
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
    </section>
  )
}

export default Products;