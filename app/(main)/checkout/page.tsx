'use client';

import { useEffect, useState } from "react";
import { useCart } from "../cart/CartContext";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import apiClient from "@/lib/api";
import toast from "react-hot-toast";
import Select from 'react-select';
import { Province, City, District, SelectOption } from "@/types";
import { ShieldCheck, Truck, ArrowLeft, Building, User, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';

const paymentMethods = [
  { id: 'bank_transfer', img: 'bca.png', fee: 0, percent: 0, name: 'Bank Transfer BCA', description: 'Diproses Hari Kerja' },
  { id: 'va_bca', img: 'bca.png', fee: 0, percent: 0, name: 'BCA Virtual Account', description: 'Diproses H+1 Hari Kerja' },
];

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart } = useCart();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const [provinces, setProvinces] = useState<SelectOption[]>([]);
  const [cities, setCities] = useState<SelectOption[]>([]);
  const [districts, setDistricts] = useState<SelectOption[]>([]);
  const [rawDistricts, setRawDistricts] = useState<District[]>([]);
  const [postalCodes, setPostalCodes] = useState<SelectOption[]>([]);

  const [selectedProvince, setSelectedProvince] = useState<SelectOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<SelectOption | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<SelectOption | null>(null);
  const [selectedPostalCode, setSelectedPostalCode] = useState<SelectOption | null>(null);

  const [isCityLoading, setIsCityLoading] = useState(false);
  const [isDistrictLoading, setIsDistrictLoading] = useState(false);
  const [isPostalCodeLoading, setIsPostalCodeLoading] = useState(false);

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [paymentFee, setPaymentFee] = useState(0);
  const [grandTotal, setGrandTotal] = useState(totalPrice);

  useEffect(() => {
    if (cartItems.length === 0 && !isSuccess) {
      toast.error("Keranjang Anda kosong, silakan belanja dulu.");
      router.push('/shop');
    }
  }, [cartItems, router, isSuccess]);

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await apiClient.get('/provinces');
        const options = response.data.data.map((prov: Province) => ({
          value: prov.id.toString(),
          label: prov.province_name,
        }));
        setProvinces(options);
      } catch (err) {
        toast.error("Gagal memuat data provinsi.");
      }
    };
    fetchProvinces();
  }, []);

  useEffect(() => {
    if (selectedProvince?.value) {
      setIsCityLoading(true);
      setCities([]);
      setDistricts([]);
      setSelectedCity(null);
      setSelectedDistrict(null);

      const fetchCities = async () => {
        try {
          const response = await apiClient.get(`/cities/${selectedProvince.value}`);
          const options = response.data.data.map((city: City) => ({
            value: city.id.toString(),
            label: city.city_name,
          }));
          setCities(options);
        } catch (err) {
          console.error("Gagal mengambil kota:", err);
          toast.error("Gagal memuat data kota.");
        } finally {
          setIsCityLoading(false);
        }
      };
      fetchCities();
    }
  }, [selectedProvince]);

  useEffect(() => {
    if (selectedCity?.value) {
      setIsDistrictLoading(true);
      setDistricts([]);
      setPostalCodes([]);
      setRawDistricts([]);
      setSelectedDistrict(null);
      setSelectedPostalCode(null);

      const fetchDistrict = async () => {
        try {
          const response = await apiClient.get(`/districts/${selectedCity.value}`);
          setRawDistricts(response.data.data);
          const options = response.data.data.map((dist: District) => ({
            value: dist.id.toString(),
            label: dist.district_name,
          }));
          setDistricts(options);
        } catch (err) {
          console.error("Gagal mengambil kecamatan:", err);
          toast.error("Gagal memuat data kecamatan.");
        } finally {
          setIsDistrictLoading(false);
        }
      };
      fetchDistrict();
    }
  }, [selectedCity]);

  const handleDistrictChange = (option: SelectOption | null) => {
    setSelectedDistrict(option);
    setIsDistrictLoading(true)
    setPostalCodes([]);
    setSelectedPostalCode(null);

    if (option) {
      const districtData = rawDistricts.find(d => d.id.toString() === option.value);
      if (districtData && districtData.postal_code) {
        const postalOptions = districtData.postal_code.map(pc => ({
          value: pc,
          label: pc,
        }));
        setPostalCodes(postalOptions);
        if (postalOptions.length === 1) {
          setSelectedPostalCode(postalOptions[0]);
        }
        setIsDistrictLoading(false)
      }
    }
  };

  useEffect(() => {
    let newFee = 0;
    const method = paymentMethods.find(m => m.id === selectedPaymentMethod);
    if (method) {
      const percentageFee = totalPrice * (method.percent / 100);
      newFee = method.fee + percentageFee;
    }
    setPaymentFee(newFee);
    setGrandTotal(totalPrice + shippingCost + newFee);
  }, [selectedPaymentMethod, totalPrice, shippingCost]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (!/^\d*$/.test(value)) return;
    if (value.startsWith('0')) {
      value = value.substring(1);
    }
    setPhone(value);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || cartItems.length === 0) return;

    if (phone.length < 9) {
      toast.error("Nomor HP terlalu pendek.");
      return;
    }
    if (!phone.startsWith("8")) {
      toast.error("Nomor HP harus diawali angka 8 (contoh: 812...)");
      return;
    }
    if (!selectedPaymentMethod) {
      toast.error("Mohon pilih metode pembayaran.");
      setError("Mohon pilih metode pembayaran.");
      const paymentSection = document.getElementById('payment-section');
      if (paymentSection) {
        paymentSection.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setIsLoading(true);
    setError(null);

    const provinceName = selectedProvince?.label || "";
    const cityName = selectedCity?.label || "";
    const districtName = selectedDistrict?.label || "N/A";
    const postalCode = selectedPostalCode?.label || "00000";
    const paymentMethod = selectedPaymentMethod || "";

    const referralCode = Cookies.get("fukumi_ref") || null;
    const orderItems = cartItems.map(item => ({
      product_id: item.id,
      quantity: item.quantity,
      price_at_purchase: item.price,
    }));
    const formattedPhone = "62" + phone;

    const payload = {
      customer_name: name,
      customer_email: email,
      customer_phone: formattedPhone,
      shipping_address_line: address,
      shipping_district: districtName,
      shipping_city: cityName,
      shipping_province: provinceName,
      shipping_postal_code: postalCode,
      items: orderItems,
      referral_code: referralCode,
      subtotal_amount: totalPrice,
      shipping_cost: shippingCost,
      payment_gateway_fee: paymentFee,
      grand_total_amount: grandTotal,
      payment_method: paymentMethod
    };

    try {
      const response = await apiClient.post('/order', payload);
      setIsSuccess(true);
      toast.success('Order berhasil dibuat. Silakan lakukan pembayaran.');
      clearCart();
      const orderNumber = response.data.order_number;
      router.push(`/order/${orderNumber}/payment`);
    } catch (err: any) {
      console.error("Gagal membuat order:", err);
      setError(err.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi.");
      toast.error(err.response?.data?.message || "Gagal membuat order.");
    } finally {
      setIsLoading(false);
    }
  };

  // Style Premium untuk React-Select
  const customSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      borderColor: state.isFocused ? '#0E5B31' : '#E5E7EB',
      boxShadow: state.isFocused ? '0 0 0 1px #0E5B31' : 'none',
      backgroundColor: '#F9FAFB',
      padding: '4px',
      borderRadius: '0.75rem',
      '&:hover': { borderColor: state.isFocused ? '#0E5B31' : '#D1D5DB' },
      cursor: 'pointer',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#0E5B31' : state.isFocused ? '#F0FDF4' : 'white',
      color: state.isSelected ? 'white' : '#111827',
      cursor: 'pointer',
    }),
  };

  // Jangan render apapun jika belum sukses tapi keranjang kosong
  if (cartItems.length === 0 && !isSuccess) return null;

  return (
    <div className="bg-gray-50/80 min-h-screen pt-[100px] md:pt-[120px] pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">

        {/* Header Distraction-Free */}
        <Link href="/cart" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0E5B31] transition-colors font-medium mb-8">
          <ArrowLeft size={18} />
          Kembali ke Keranjang
        </Link>

        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">
          Selesaikan Pesanan
        </h1>

        <form id="checkout-form" onSubmit={handleSubmitOrder} className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* BAGIAN KIRI: FORM PENGIRIMAN */}
          <div className="w-full lg:w-2/3">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 md:p-10 mb-8">

              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-[#0E5B31]">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Data Pemesan</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className="text-sm font-semibold text-gray-700">Nama Penerima</label>
                  <input
                    type="text" id="name" required
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm font-semibold text-gray-700">Alamat Email</label>
                  <input
                    type="email" id="email" required
                    placeholder="nama@email.com"
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 mb-8">
                <label htmlFor="phone" className="text-sm font-semibold text-gray-700">Nomor HP / WhatsApp (Aktif)</label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 top-0 bottom-0 flex items-center justify-center bg-gray-100 border-y border-l border-gray-200 rounded-l-xl px-4 text-gray-600 font-medium">
                    +62
                  </div>
                  <input
                    type="tel" id="phone" required
                    className="w-full pl-[4.5rem] pr-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="81234567890"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100 mt-10">
                <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-[#0E5B31]">
                  <MapPin size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Alamat Pengiriman</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="province" className="text-sm font-semibold text-gray-700">Provinsi</label>
                  <Select
                    id="province" instanceId="province-select"
                    options={provinces} value={selectedProvince} onChange={(option) => setSelectedProvince(option)}
                    isSearchable placeholder="Cari provinsi..." required styles={customSelectStyles}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="city" className="text-sm font-semibold text-gray-700">Kabupaten/Kota</label>
                  <Select
                    id="city" instanceId="city-select"
                    options={cities} value={selectedCity} onChange={(option) => setSelectedCity(option)}
                    isSearchable isLoading={isCityLoading} isDisabled={provinces.length === 0}
                    placeholder={isCityLoading ? "Memuat..." : "Cari kabupaten/kota..."} required styles={customSelectStyles}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="district" className="text-sm font-semibold text-gray-700">Kecamatan</label>
                  <Select
                    id="district" instanceId="district-select"
                    options={districts} value={selectedDistrict} onChange={handleDistrictChange}
                    isSearchable isLoading={isDistrictLoading} isDisabled={cities.length === 0}
                    placeholder={isDistrictLoading ? "Memuat..." : "Cari kecamatan..."} required styles={customSelectStyles}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="postalcode" className="text-sm font-semibold text-gray-700">Kode Pos</label>
                  <Select
                    id="postalcode" instanceId="postalcode-select"
                    options={postalCodes} value={selectedPostalCode} onChange={(option) => setSelectedPostalCode(option)}
                    isSearchable isLoading={isPostalCodeLoading} isDisabled={districts.length === 0}
                    placeholder={isPostalCodeLoading ? "Memuat..." : "Cari kode pos..."} required styles={customSelectStyles}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="address" className="text-sm font-semibold text-gray-700">Alamat Lengkap</label>
                <textarea
                  id="address" rows={3} required
                  placeholder="Nama jalan, gedung, no. rumah, RT/RW..."
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5B31]/20 focus:border-[#0E5B31] transition-all resize-none"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                ></textarea>
              </div>

            </div>

            {/* Metode Pembayaran (Pindah ke kiri bawah) */}
            <div id="payment-section" className="bg-white rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 md:p-10">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Pilih Metode Pembayaran</h3>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    htmlFor={method.id}
                    className={`flex items-center p-4 border rounded-2xl cursor-pointer transition-all duration-300
                                  ${selectedPaymentMethod === method.id
                        ? 'border-[#0E5B31] bg-green-50/50 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                  >
                    <input
                      type="radio" id={method.id} name="payment_method" value={method.id}
                      checked={selectedPaymentMethod === method.id}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-[#0E5B31] focus:ring-[#0E5B31] accent-[#0E5B31]"
                    />
                    <div className="ml-4 flex-shrink-0 w-16 h-10 bg-white border border-gray-100 rounded flex items-center justify-center p-1 shadow-sm">
                      <img
                        src={`https://images.tokopedia.net/img/payment/icons/${method.img}`}
                        alt={method.name} className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="ml-4">
                      <span className="block font-semibold text-gray-800">{method.name}</span>
                      <p className="text-sm text-gray-500">{method.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

          </div>

          {/* BAGIAN KANAN: RINGKASAN ORDER FINAL */}
          <div className="w-full lg:w-1/3">
            <div className="sticky top-[110px] bg-white rounded-3xl border border-[#0E5B31]/10 shadow-[0_8px_40px_rgba(14,91,49,0.06)] p-6 md:p-8">

              <h3 className="text-xl font-extrabold text-gray-900 mb-6">Pesanan Anda</h3>

              <div className="space-y-4 mb-6 max-h-[250px] overflow-y-auto pr-2 hide-scrollbar">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center p-1 border border-gray-100 flex-shrink-0">
                      <img src={item.thumbnail_url} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <div className="flex flex-col justify-center w-full">
                      <span className="font-bold text-gray-900 text-sm line-clamp-2 leading-snug">{item.name}</span>
                      <div className="flex justify-between items-center mt-1 w-full">
                        <span className="text-xs font-medium text-gray-500">{item.quantity} x Rp {item.price.toLocaleString('id-ID')}</span>
                        <span className="font-bold text-gray-900 text-sm">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">Rp {totalPrice.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between items-center text-sm text-gray-600">
                  <span>Biaya Ongkos Kirim</span>
                  {shippingCost === 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 line-through text-xs">Rp 20.000</span>
                      <span className="text-[#0E5B31] font-bold bg-green-100 px-2 py-0.5 rounded text-xs border border-green-200">GRATIS</span>
                    </div>
                  ) : (
                    <span className="font-semibold text-gray-900">Rp {shippingCost.toLocaleString('id-ID')}</span>
                  )}
                </div>

                <div className="flex justify-between items-center text-sm text-gray-600">
                  <span>Biaya Transaksi</span>
                  {paymentFee === 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 line-through text-xs">Rp 2.500</span>
                      <span className="text-[#0E5B31] font-bold bg-green-100 px-2 py-0.5 rounded text-xs border border-green-200">GRATIS</span>
                    </div>
                  ) : (
                    <span className="font-semibold text-gray-900">Rp {paymentFee.toLocaleString('id-ID', { minimumFractionDigits: 0 })}</span>
                  )}
                </div>
              </div>

              <div className="bg-green-50/80 border border-green-100 p-4 rounded-2xl mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-900">Total Bayar</span>
                  <span className="font-black text-2xl text-[#0E5B31]">
                    Rp {grandTotal.toLocaleString('id-ID', { minimumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {error && (
                <div className="mb-4 text-center text-red-600 bg-red-50 border border-red-100 py-3 px-4 rounded-xl text-sm font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center bg-[#0E5B31] text-white py-4 rounded-2xl font-bold text-lg hover:-translate-y-1 shadow-[0_8px_20px_rgba(14,91,49,0.25)] hover:shadow-[0_12px_25px_rgba(14,91,49,0.35)] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Memproses...
                  </span>
                ) : (
                  "Buat Pesanan"
                )}
              </button>

              <div className="mt-6 flex flex-col items-center justify-center gap-1.5 text-center">
                <div className="flex items-center gap-1.5 text-[#0E5B31] font-semibold text-sm">
                  <ShieldCheck size={16} />
                  Pembayaran Terjamin 100% Aman
                </div>
                <p className="text-xs text-gray-400">Data Anda dilindungi dengan enkripsi standar industri.</p>
              </div>

            </div>
          </div>

        </form>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}