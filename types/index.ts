// Tipe data berdasarkan ProductResource Laravel kita
export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  price_formatted: string;
  stock: number;
  weight_gram: number;
  thumbnail_url: string;
  description?: string; // Deskripsi lengkap (opsional di list)
}

// Tipe data untuk item di keranjang
export interface CartItem extends Product {
  quantity: number;
}

// Tipe data untuk response API (jika pakai pagination)
export interface PaginatedResponse<T> {
  data: T[];
  links: any;
  meta: any;
}