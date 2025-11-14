"use client";

import Image from "next/image";
import { useCart } from "./cart/CartContext";
import Banner from "@/components/Banner";
import Products from "@/components/Products";

export default function HomePage() {
  const { addToCart } = useCart();



  return (
    <div className="bg-white">

      <Banner/>
      <Products/>

    </div>
  );
}