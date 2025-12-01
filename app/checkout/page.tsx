"use client";

import { useEffect, useState } from "react";
import { useCart } from "../cart/CartContext";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import apiClient from "@/lib/api"; // Pastikan Anda sudah membuat file ini
import toast from "react-hot-toast";
import Select from 'react-select';
import { Province, City, District, SelectOption } from "@/types";

const paymentMethods = [
  { id: 'va_bca', img: 'bca.png', fee : 0, percent : 0, name: 'BCA Virtual Account'},
  { id: 'bank_transfer', img: 'bca.png', fee : 0, percent : 0, name: 'Bank Transfer BCA'},
  // { id: 'dana', img: 'dana.png', fee : 0, percent : 1.5, name: 'DANA' },
  // { id: 'alfamart', img: 'alfamart.png', fee : 5000, percent : 0, name: 'Alfamart' },
  // { id: 'credit_card', img: 'master-card.png', fee : 2000, percent : 5, name: 'Kartu Kredit/Debit' },
  // { id: 'qris', img: 'qris.png', fee : 0, percent : 0.7, name: 'QRIS' },
];

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart } = useCart();
  const router = useRouter();
  // 1. State untuk menampung data form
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

  // 4. State baru untuk item terpilih (kita simpan ID-nya)
  const [selectedProvince, setSelectedProvince] = useState<SelectOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<SelectOption | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<SelectOption | null>(null);
  const [selectedPostalCode, setSelectedPostalCode] = useState<SelectOption | null>(null);

  // 5. State loading untuk dropdown
  const [isCityLoading, setIsCityLoading] = useState(false);
  const [isDistrictLoading, setIsDistrictLoading] = useState(false);
  const [isPostalCodeLoading, setIsPostalCodeLoading] = useState(false);

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [shippingCost, setShippingCost] = useState(0); // Tetap 0 untuk sekarang
  const [paymentFee, setPaymentFee] = useState(0);
  const [grandTotal, setGrandTotal] = useState(totalPrice);

  useEffect(() => {
    // Cek jika keranjang kosong DAN kita sudah di client-side (totalPrice 0)
    // Kita gunakan totalPrice > 0 atau cartItems.length sebagai indikator
    if (cartItems.length === 0 && !isSuccess) {
       toast.error("Keranjang Anda kosong, silakan belanja dulu.");
       router.push('/shop'); // Redirect aman di sini
    }
  }, [cartItems, router, isSuccess]);

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await apiClient.get('/provinces');
        // Transformasi data API ke format { value, label }
        const options = response.data.data.map((prov: Province) => ({
          value: prov.id.toString(), // Pastikan value adalah string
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
    // Jalankan jika selectedProvince (object) ada
    if (selectedProvince?.value) {
      setIsCityLoading(true);
      setCities([]);
      setDistricts([]);
      setSelectedCity(null);
      setSelectedDistrict(null);

      const fetchCities = async () => {
        try {
          // Gunakan selectedProvince.value untuk call API
          const response = await apiClient.get(`/cities/${selectedProvince.value}`);
          const options = response.data.data.map((city: City) => ({
            value: city.id.toString(),
            label: `${city.city_name}`, // Label yang lebih deskriptif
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
  }, [selectedProvince]); // Dependency-nya adalah object selectedProvince

  // 8. useEffect: Ambil data kecamatan saat kota dipilih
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
    // Reset kode pos
    setPostalCodes([]);
    setSelectedPostalCode(null);

    if (option) {
      // Cari data mentah kecamatan yang sesuai
      const districtData = rawDistricts.find(d => d.id.toString() === option.value);
      
      if (districtData && districtData.postal_code) {
        // Transformasi array postal_code menjadi SelectOption
        const postalOptions = districtData.postal_code.map(pc => ({
          value: pc,
          label: pc,
        }));
        setPostalCodes(postalOptions);

        // Opsional: Otomatis pilih jika hanya ada 1 kode pos
        if (postalOptions.length === 1) {
          setSelectedPostalCode(postalOptions[0]);
        }
        setIsDistrictLoading(false)
      }
    }
  };

  useEffect(() => {
    let newFee = 0;
    
    // Cari metode pembayaran yang dipilih
    const method = paymentMethods.find(m => m.id === selectedPaymentMethod);

    if (method) {
      // Hitung biaya persen dari subtotal (totalPrice)
      const percentageFee = totalPrice * (method.percent / 100);
      // Biaya total adalah biaya tetap + biaya persen
      newFee = method.fee + percentageFee;
    }

    setPaymentFee(newFee);
    setGrandTotal(totalPrice + shippingCost + newFee);

  }, [selectedPaymentMethod, totalPrice, shippingCost]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Hanya izinkan angka
    if (!/^\d*$/.test(value)) return;

    // Mencegah user mengetik '0' di awal (Auto-correct)
    // Karena sudah ada +62 di depan, user harusnya ngetik 8...
    if (value.startsWith('0')) {
      value = value.substring(1);
    }

    setPhone(value);
  };

  // 2. Fungsi untuk submit order
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoading) return; 

    if (cartItems.length === 0) return;

    if (phone.length < 9) { 
        toast.error("Nomor HP terlalu pendek.");
        return;
    }
    
    if (!phone.startsWith("8")) {
        toast.error("Nomor HP harus diawali angka 8 (contoh: 812...)");
        return;
    }

    if (!selectedPaymentMethod) {
      toast.error("Mohon pilih metode pembayaran."); // Tampilkan notifikasi (Toast)
      setError("Mohon pilih metode pembayaran."); // Tampilkan pesan error di bawah form
      
      // Scroll ke bagian pembayaran agar user sadar (Opsional)
      const paymentSection = document.getElementById('payment-section');
      if (paymentSection) {
        paymentSection.scrollIntoView({ behavior: 'smooth' });
      }
      
      return; // Hentikan proses submit!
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

    // 5. Buat payload lengkap untuk dikirim ke Laravel
    const payload = {
      customer_name: name,
      customer_email: email,
      customer_phone: formattedPhone,
      
      shipping_address_line: address, // Nama jalan, RT/RW
      shipping_district: districtName, // Misal: "Waru"
      shipping_city: cityName, // Misal: "Kabupaten Sidoarjo"
      shipping_province: provinceName, // Misal: "Jawa Timur"
      shipping_postal_code: postalCode,
      
      items: orderItems,
      referral_code: referralCode,
      
      subtotal_amount: totalPrice,
      shipping_cost: shippingCost, // TODO: Integrasi biaya ongkir
      payment_gateway_fee: paymentFee,
      grand_total_amount: grandTotal,
      payment_method: paymentMethod
    };

   try {
      // 1. Kirim data ke Backend
      // Simpan response ke variabel agar bisa ambil order_number
      const response = await apiClient.post('/order', payload);

      setIsSuccess(true);

      // 2. Tampilkan notifikasi sukses
      toast.success('Order berhasil dibuat. Silakan lakukan pembayaran.');
      
      // 3. Kosongkan keranjang
      clearCart();
      
      // 4. Ambil nomor order dari response API
      const orderNumber = response.data.order_number;

      // 5. Redirect ke halaman Payment dengan jeda (untuk menghindari error state)
        // ARAHKAN KE HALAMAN PAYMENT
      router.push(`/order/${orderNumber}/payment`); 

    } catch (err: any) {
      console.error("Gagal membuat order:", err);
      setError(err.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi.");
      toast.error(err.response?.data?.message || "Gagal membuat order.");
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Style kustom untuk react-select agar mirip Tailwind
  const customSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      borderColor: state.isFocused ? '#369d66' : '#8e8e8e',
      boxShadow: state.isFocused ? '0 0 0 1px #369d66' : 'none',
      '&:hover': {
        borderColor: state.isFocused ? '#369d66' : '#777777',
      },
      padding: '2px', // Sedikit padding internal
      borderRadius: '0.5rem', // rounded-lg
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#369d66' : state.isFocused ? '#F3F4F6' : 'white',
      color: state.isSelected ? 'white' : '#111827',
    }),
  };

  return (
    <div className="bg-white">
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Checkout</h2>
          
          {/* 8. Gunakan <form onSubmit=...> */}
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 md:grid-cols-2 gap-16">
            
            {/* Kolom Kiri: Form Alamat */}
            <div>
              <h3 className="text-xl font-bold mb-4">Informasi Pengiriman</h3>
              <div className="mb-4">
                <label htmlFor="name" className="block text-gray-700 font-bold mb-2">Nama Penerima</label>
                <input 
                  type="text" id="name" required
                  className="w-full px-3 py-2 border rounded-lg border-[#8e8e8e] hover:border-[#777777] focus:border-[#369d66] focus:shadow-[0_0_0_1px_#369d66] focus:ring-0 focus:outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="email" className="block text-gray-700 font-bold mb-2">Email</label>
                <input 
                  type="email" id="email" required
                  className="w-full px-3 py-2 border rounded-lg border-[#8e8e8e] hover:border-[#777777] focus:border-[#369d66] focus:shadow-[0_0_0_1px_#369d66] focus:ring-0 focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="phone" className="block text-gray-700 font-bold mb-2">Nomor HP / WhatsApp</label>
                <div className="relative">
                    <input 
                    type="tel" 
                    id="phone" 
                    required 
                    className="w-full px-3 py-2 border rounded-lg pl-14 border-[#8e8e8e] hover:border-[#777777] focus:border-[#369d66] focus:shadow-[0_0_0_1px_#369d66] focus:ring-0 focus:outline-none" // Tambah padding kiri untuk kode negara
                    value={phone}
                    onChange={handlePhoneChange} // Panggil handler kustom
                    placeholder="81234567890"
                    />
                    {/* Hiasan Kode Negara Indonesia */}
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center pointer-events-none">
                        <span className="text-gray-500 font-medium border-r pr-2 border-gray-300">+62</span>
                    </div>
                </div>
                {/* <p className="text-xs text-gray-500 mt-1">*Tanpa angka 0 atau +62 di depan</p> */}
              </div>
              <div className="mb-4">
                <label htmlFor="province" className="block text-gray-700 font-bold mb-2">Provinsi</label>
                <Select
                  id="province"
                  instanceId="province-select" // Wajib untuk Next.js
                  options={provinces}
                  value={selectedProvince}
                  onChange={(option) => setSelectedProvince(option)}
                  isSearchable={true}
                  placeholder="Cari dan pilih provinsi..."
                  required
                  styles={customSelectStyles}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="city" className="block text-gray-700 font-bold mb-2">Kota / Kabupaten</label>
                <Select
                  id="city"
                  instanceId="city-select"
                  options={cities}
                  value={selectedCity}
                  onChange={(option) => setSelectedCity(option)}
                  isSearchable={true}
                  isLoading={isCityLoading}
                  isDisabled={provinces.length === 0}
                  placeholder={isCityLoading ? "Memuat..." : "Cari kota/kabupaten..."}
                  required
                  styles={customSelectStyles}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="district" className="block text-gray-700 font-bold mb-2">Kecamatan</label>
                <Select
                  id="district"
                  instanceId="district-select"
                  options={districts}
                  value={selectedDistrict}
                  onChange={handleDistrictChange}
                  isSearchable={true}
                  isLoading={isDistrictLoading}
                  isDisabled={cities.length === 0}
                  placeholder={isDistrictLoading ? "Memuat..." : "Cari kecamatan..."}
                  required
                  styles={customSelectStyles}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="postalcode" className="block text-gray-700 font-bold mb-2">Kode Pos</label>
                <Select
                  id="postalcode"
                  instanceId="postalcode-select"
                  options={postalCodes}
                  value={selectedPostalCode}
                  onChange={(option) => setSelectedPostalCode(option)}
                  isSearchable={true}
                  isLoading={isPostalCodeLoading}
                  isDisabled={districts.length === 0}
                  placeholder={isPostalCodeLoading ? "Memuat..." : "Cari kode pos..."}
                  required
                  styles={customSelectStyles}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="address" className="block text-gray-700 font-bold mb-2">Alamat Lengkap</label>
                <textarea 
                  id="address" rows={4} required
                  className="w-full px-3 py-2 border rounded-lg border-[#8e8e8e] hover:border-[#777777] focus:border-[#369d66] focus:shadow-[0_0_0_1px_#369d66] focus:ring-0 focus:outline-none"
                  placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                ></textarea>
              </div>
            </div>
            
            {/* Kolom Kanan: Ringkasan Order */}
            <div>
              <h3 className="text-xl font-bold mb-4">Pesanan Kamu</h3>
              <div className="space-y-4 mb-8">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex items-center">
                      <img 
                        src={item.thumbnail_url} 
                        alt={item.name}
                        className="w-16 h-16 rounded-md object-cover mr-4"
                      />
                      <div>
                        <span className="font-bold">{item.name}</span>
                        <p className="text-sm text-gray-600">Jumlah: {item.quantity}</p>
                      </div>
                    </div>
                    <div>Rp {(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              <div id="payment-section" className="border-t border-[#8e8e8e] pt-6 mt-6 mb-6">
                <h3 className="text-xl font-bold mb-4">Metode Pembayaran</h3>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <label 
                      key={method.id}
                      htmlFor={method.id}
                      className={`flex items-center p-2 border-b  cursor-pointer transition-all
                                  ${selectedPaymentMethod === method.id ? 'border-primary' : 'border-gray-200'}`}
                    >
                      <input 
                        type="radio"
                        id={method.id}
                        name="payment_method"
                        value={method.id}
                        checked={selectedPaymentMethod === method.id}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-primary focus:ring-primary accent-primary"
                      />
                      {/* Ganti span ini dengan <img> jika Anda punya logo */}
                      <img 
                         src={"https://images.tokopedia.net/img/payment/icons/" + method.img} 
                         alt={method.name}
                         className="ml-4 h-6 w-auto" // Atur tinggi gambar
                      />
                      <span className="ml-3 font-semibold text-gray-700">{method.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rincian Total */}
              <div className="border-t pt-4 mt-8 space-y-2">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span>Rp {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Biaya Ongkos Kirim</span>
                  {shippingCost === 0 ? (
                    <div className="flex items-center gap-2">
                        {/* Harga Coret (Psikologi Diskon) */}
                        <span className="text-gray-400 line-through text-xs">Rp 20.000</span>
                        {/* Badge Gratis */}
                        <span className="text-primary font-bold bg-green-100 px-2 py-0.5 rounded text-xs border border-green-200">
                          GRATIS
                        </span>
                    </div>
                  ) : (
                    <span>Rp {shippingCost.toLocaleString()}</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-gray-600">
                  <span>Biaya Transaksi</span>
                  {/* Gunakan state 'paymentFee' */}
                  {paymentFee === 0 ? (
                    <div className="flex items-center gap-2">
                        {/* Harga Coret (Psikologi Diskon) */}
                        <span className="text-gray-400 line-through text-xs">Rp 1.000</span>
                        {/* Badge Gratis */}
                        <span className="text-primary font-bold bg-green-100 px-2 py-0.5 rounded text-xs border border-green-200">
                          GRATIS
                        </span>
                    </div>
                  ) : (
                    <span>Rp {paymentFee.toLocaleString('id-ID', { minimumFractionDigits: 0 })}</span>
                  )}
                </div>
                <div className="mt-4 flex justify-between items-center font-bold text-xl border-t pt-2">
                  <span>Total</span>
                  {/* Gunakan state 'grandTotal' */}
                  <span>Rp {grandTotal.toLocaleString('id-ID', { minimumFractionDigits: 0 })}</span>
                </div>
              </div>

              {/* Tampilkan error jika ada */}
              {error && (
                <div className="my-4 text-center text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                // 9. Gunakan warna 'primary' dan atur 'disabled' state
                className="mt-8 w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing..." : "Buat Pesanan"}
              </button>
            </div>
          </form>

        </div>
      </section>
    </div>
  );
}