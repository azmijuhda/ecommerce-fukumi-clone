'use client';

import { useCart } from "@/app/(main)/cart/CartContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import apiClient from "@/lib/api";
import { Product, PaginatedResponse } from "@/types";
import Link from "next/link";
import { ShoppingCart, Search } from "lucide-react";

function Products() {
  const router = useRouter();
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  // Sesuai instruksi: Hanya berisi Box dan Pouch saja (+ Semua)
  const categories = ["Semua", "Box", "Pouch"];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.get<PaginatedResponse<Product>>('/products');
        setProducts(response.data.data);
      } catch (err) {
        console.error("Gagal mengambil produk:", err);
        setError("Gagal memuat produk. Coba lagi nanti.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    addToCart(product, 1);
    router.push("/cart");
  };

  // Logika Filter Produk berdasarkan teks Input Pencarian & Kategori Teks Produk
  const filteredProducts = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());

    let matchCategory = true;
    if (selectedCategory === "Box") {
      matchCategory = product.name.toLowerCase().includes("box");
    } else if (selectedCategory === "Pouch") {
      matchCategory = product.name.toLowerCase().includes("pouch");
    }

    return matchSearch && matchCategory;
  });

  if (isLoading) {
    return (
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <div className="w-8 h-8 border-4 border-[#0E5B31] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Memuat katalog...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-xl font-medium">{error}</div>
      </section>
    );
  }

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 md:px-6">

        {/* Header & Filter Section */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-12 gap-8">

          <div className="text-center lg:text-left">
            <span className="text-sm font-bold tracking-wider text-[#0E5B31] uppercase mb-2 block">Katalog</span>
            <h2 className="text-2xl md:text-2xl lg:text-4xl font-extrabold text-gray-900">Produk Fukumi</h2>
          </div>

          {/* Filter Pills & Search Container */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4">

            {/* Kategori Pills */}
            <div className="flex overflow-x-auto pb-2 sm:pb-0 hide-scrollbar gap-2 lg:max-w-md w-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${selectedCategory === cat
                    ? 'bg-[#0E5B31] text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-64 flex-shrink-0">
              <input
                type="text"
                placeholder="Cari produk..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>

          </div>
        </div>

        {/* Grid Produk - Tampil 2 ke samping di Mobile */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Produk tidak ditemukan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
            {filteredProducts.map((product) => (
              <Link
                href={`/shop/${product.slug}`}
                key={product.id}
                className="group flex flex-col bg-white rounded-xl md:rounded-2xl border border-gray-100 hover:border-transparent hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >

                {/* Image Wrapper */}
                <div className="relative aspect-square overflow-hidden bg-gray-50 flex items-center justify-center p-2 md:p-4">
                  <img
                    src={product.thumbnail_url}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 ease-in-out group-hover:scale-110"
                  />
                </div>

                {/* Card Content */}
                <div className="p-3 md:p-6 flex flex-col flex-grow">
                  <h3 className="text-sm md:text-lg font-bold text-gray-800 group-hover:text-[#0E5B31] transition-colors line-clamp-2 mb-1">
                    {product.name}
                  </h3>

                  <div className="mt-auto flex items-end justify-between pt-4 md:pt-0">
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400 hidden md:block">Harga</span>
                      <span className="text-sm md:text-xl font-extrabold text-gray-900">
                        {product.price_formatted}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      className="flex items-center justify-center bg-gray-50 border border-gray-200 hover:bg-[#0E5B31] hover:border-[#0E5B31] text-gray-700 hover:text-white w-8 h-8 md:w-auto md:h-auto md:px-4 md:py-2.5 rounded-full font-semibold transition-all duration-300 shadow-sm"
                    >
                      <ShoppingCart size={16} className="md:w-[18px] md:h-[18px]" />
                      <span className="text-sm hidden md:inline-block ml-2">Beli</span>
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}} />
    </section>
  )
}

export default Products;