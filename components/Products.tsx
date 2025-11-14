'use client'; // 1. Menjadikan ini Client Component agar bisa pakai hook

// 2. FIX: Mencoba path import alternatif, dengan asumsi 'Product.tsx' ada di dalam folder 'app'
import { useCart } from "@/app/cart/CartContext"; 
import { useRouter } from "next/navigation";

interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
}

const products: Product[] = [
{
    id: 1,
    name: "Fukumi Beras Porang 1kg",
    price: 150000,
    image: "/pouch.jpeg",
    description: "Beras porang dalam kemasan 1kg.",
},
{
    id: 2,
    name: "Fukumi Beras Porang Sachet",
    price: 5000,
    image: "/box.jpeg",
    description: "Beras porang dalam kemasan sachet praktis.",
},
{
    id: 3,
    name: "Fukumi Value Pack",
    price: 250000,
    image: "/pouch.jpeg",
    description: "Paket hemat beras porang Fukumi.",
},
];

function Products() {


const router = useRouter();
const { addToCart } = useCart();

const handleAddToCart = (product: Product) => {
    addToCart(product);
    router.push("/cart");
  };
  // 3. Panggil hook di dalam fungsi komponen
  return (
    <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Our Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* 4. FIX: Ganti <Image> dengan <img> standar HTML */}
                <img src={product.image} alt={product.name} className="w-full h-auto object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">{product.name}</h3>
                  <p className="mt-2 text-gray-600">{product.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    {/* GANTI WARNA: text-green-600 -> text-primary */}
                    <span className="text-xl font-bold text-primary">Rp {product.price.toLocaleString()}</span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      // GANTI WARNA: bg-green-600 hover:bg-green-700 -> bg-primary hover:bg-primary-dark
                      className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded"
                    >
                      Add to Cart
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

export default Products