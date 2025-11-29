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

// Tipe data untuk gambar produk
export interface ProductImage {
  id: number;
  url: string;
}

// Tipe data untuk list produk (dari ProductResource)
export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  price_formatted: string;
  stock: number;
  weight_gram: number;
  thumbnail_url: string;
}

// TIPE BARU: Untuk data detail produk (dari ProductDetailResource)
export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  price_formatted: string;
  stock: number;
  weight_gram: number;
  images: string[]; // Perbedaan utama ada di sini
}

// Tipe data untuk item di keranjang
export interface CartItem extends Product {
  quantity: number;
}

// Tipe data untuk response API list (pagination)
export interface PaginatedResponse<T> {
  data: T[];
  links: any;
  meta: any;
}

// TIPE BARU: Untuk response API detail
export interface ApiDetailResponse<T> {
  order : T;
  data: T;
}

export interface Province {
  id: string;
  province_name: string;
}
export interface City {
  id: string;
  city_name: string;
  type: string;
  postal_code: string;
}
export interface District {
  id: string;
  district_name: string;
  postal_code : string[];
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price_at_purchase: string; // API Laravel mungkin mengembalikan string
  total_price: string;
}

// TIPE BARU UNTUK ORDER LENGKAP
export interface FullOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address_line: string;
  shipping_district: string;
  shipping_city: string;
  shipping_province: string;
  shipping_postal_code: string;
  
  subtotal_amount: string;
  shipping_cost: string;
  payment_gateway_fee: string;
  grand_total_amount: string;
  
  payment_bank: string;
  payment_account_number: string;
  payment_account_holder: string;
  payment_method : string;
  payment_expired : string;
  payment_status: 'pending' | 'waiting_approval' | 'paid' | 'failed';
  order_status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  
  created_at: string; // ISO date string
  items: OrderItem[]; // Array dari order items
  shipping: {
    courier: string,
    tracking_number: string,
    address_line: string,
    city: string,
    district: string,
    province: string,
    postal_code: string,
  }
}