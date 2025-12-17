import Products from "@/components/Products";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Belanja Semua Produk",
};

export default function ShopPage() {
  return (
    <div className="bg-white">
      <Products/>
    </div>
  );
}
