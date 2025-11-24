import apiClient from "@/lib/api";
import { ProductDetail, ApiDetailResponse } from "@/types";
import ProductDetailClient from "@/components/ProductDetailClient";
import { notFound } from "next/navigation";

// Fungsi getProduct (Saya tambahkan 1 baris pengaman)
async function getProduct(slug: string): Promise<ProductDetail | null> {
  
  try {
    const response = await apiClient.get<ApiDetailResponse<ProductDetail>>(`/products/${slug}`);
    return response.data.data;
  } catch (error) {
    // Error 404 dari Laravel akan ditangkap di sini
    console.error(`Gagal mengambil detail produk (${slug}):`, (error as any).message);
    return null;
  }
}

// 1. Ubah definisi tipe props: 'params' sekarang adalah sebuah Promise
export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  
  // 2. 'await' promise 'params' terlebih dahulu untuk mendapatkan object-nya
  const resolvedParams = await params;
  
  // 3. Ambil 'slug' dari object yang sudah di-await
  const slug = resolvedParams.slug;

  // 4. Console log ini sekarang akan menampilkan slug yang benar
  // console.log('SLUG YANG DIDAPAT: ', slug); 
  
  const product = await getProduct(slug);

  // 5. Jika produk null (entah karena slug salah atau API error), tampilkan 404
  if (!product) {
    notFound();
  }

  // 6. Render komponen Client
  return (
    <ProductDetailClient product={product} />
  );
}

// ==================================================================
//                  (Opsional) Fungsi Metadata
// ==================================================================

// Fungsi generateMetadata (Ini sudah benar, biarkan seperti ini)
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  // 3. Ambil 'slug' dari object yang sudah di-await
  const slug = resolvedParams.slug;

  // 4. Console log ini sekarang akan menampilkan slug yang benar
  // console.log('SLUG YANG DIDAPAT: ', slug); 
  
  const product = await getProduct(slug);
  
  if (!product) {
    return { title: "Produk tidak ditemukan" };
  }
  
  return {
    title: `${product.name}`,
    // Pastikan description ada sebelum di-substring
    description: product.description ? product.description.substring(0, 150) : "Beli produk Fukumi",
  };
}