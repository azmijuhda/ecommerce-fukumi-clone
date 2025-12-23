import apiClient from '@/lib/api';
import { FullOrder, ApiDetailResponse } from '@/types';
import { notFound } from 'next/navigation';
import { CheckCircle, Truck, Package, FileText, PackageSearch, XCircle, Clock, PackageCheck, ExternalLink, Navigation } from 'lucide-react';
import Link from 'next/link';
import CopyButton from '@/components/CopyButton';
import CompleteOrderButton from '@/components/CompleteOrderButton';
import LocalDate from '@/components/LocalDate';
import TrackingTimeline from '@/components/TrackingTimeline';

// Fungsi helper untuk memformat Rupiah
const formatRupiah = (numberString: string) => {
  const number = parseFloat(numberString);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
};

// Fungsi helper untuk memformat Tanggal
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getPaymentMethodName = (code: string) => {
  const methods: Record<string, string> = {
    'va_bca': 'BCA Virtual Account',
    'bank_transfer': 'Bank Transfer BCA',
  };
  // Kembalikan nama yang cocok, atau kodenya sendiri jika tidak ada di daftar
  return methods[code] || code || '-';
};

const statusOrder = (statusString : string) => {
  switch(statusString){
    case 'pending' :
      return 'Dibuat';
    case 'processing' :
      return 'Diproses';
    case 'shipped' :
      return 'Dikirim';
    case 'completed' :
      return 'Selesai'
    default :
      return 'Dibatalkan';
  }
};

// Fungsi untuk mengambil data Order di Server
async function getOrder(orderNumber: string): Promise<FullOrder | null> {
  try {
    // Kita panggil API yang baru dibuat di Laravel
    const response = await apiClient.get<ApiDetailResponse<FullOrder>>(`/track-order/${orderNumber}`);

    return response.data.order;
  } catch (error) {
    console.error(`Gagal mengambil order ${orderNumber}:`, (error as any).message);
    return null;
  }
}

// Komponen Status (helper)
function StatusIndicator({ status }: { status: FullOrder['order_status'] }) {
  
  // --- JIKA DIBATALKAN ---
  if (status === 'cancelled') {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-red-50 border border-red-200 rounded-lg">
        <XCircle className="w-16 h-16 text-red-500" />
        <h3 className="mt-4 text-2xl font-bold text-red-600">Pesanan Dibatalkan</h3>
        <p className="mt-1 text-gray-600">Pesanan ini telah dibatalkan.</p>
      </div>
    );
  }

  // --- JIKA TIDAK DIBATALKAN (Timeline normal) ---
  const steps = [
    { name: 'Pesanan Dibuat', status: 'pending', icon: <Package size={24} /> },
    { name: 'Pesanan Diproses', status: 'processing', icon: <PackageSearch size={24} /> },
    { name: 'Pesanan Dikirim', status: 'shipped', icon: <Truck size={24} /> },
    { name: 'Pesanan Selesai', status: 'completed', icon: <CheckCircle size={24} /> },
  ];

  const currentStatusIndex = steps.findIndex(step => step.status === status);

  return (
    <div className="flex justify-between items-start mb-8 pt-2">
      {steps.map((step, index) => (
        <div key={step.status} className="flex-1 text-center">
          <div 
            className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center
                        ${index <= currentStatusIndex ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}
          >
            {step.icon}
          </div>
          <p className={`mt-2 font-semibold ${index <= currentStatusIndex ? 'text-primary' : 'text-gray-500'}`}>
            {step.name}
          </p>
        </div>
      ))}
    </div>
  );
}


// Halaman Utama (Server Component)
export default async function OrderStatusPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const order = await getOrder((await params).orderNumber);
  const waNumber = "6281130777887"; 
  const helpMessage = `Halo Admin, saya butuh bantuan untuk order #${order?.order_number}`;
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(helpMessage)}`;

  const courierName = order?.shipping?.courier?.toUpperCase() || '';
  const trackingNumber = order?.shipping?.tracking_number;

  // 1. Cek apakah Grab (Diawali "GRAB")
  const isGrab = courierName.startsWith('GRAB');

  // 2. Cek apakah Kurir Support Tracking Internal
  // Daftar kurir yang disupport API Tracking Anda
  const internalTrackingCouriers = ['JNE', 'J&T EXPRESS', 'J&T CARGO', 'Ninja', 'Lion'];
  
  // Cek apakah nama kurir mengandung salah satu kata kunci di atas
  const isInternalTrackingAvailable = internalTrackingCouriers.some(c => courierName.includes(c));

  if (!order) {
    return notFound(); // Tampilkan 404 jika order tidak ditemukan
  }

  const statusColors: Record<string, string> = {
    'completed': 'text-primary',
    'shipped': 'text-primary',
    'processing': 'text-primary',
    'pending': 'text-primary',
    'cancelled': 'text-red-600',
  };

  const paymentStatusColors: Record<string, string> = {
    'paid': 'text-primary',
    'pending': 'text-yellow-600',
    'failed': 'text-red-600',
    'expired': 'text-red-600',
  };

  return (
    <div className="bg-gray-50 py-16">
      <div className="container mx-auto px-6 max-w-4xl">

        {order.payment_status === 'pending' && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-yellow-100 p-2 rounded-full text-yellow-700">
                        <Package size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-yellow-800">Menunggu Pembayaran</h3>
                        <p className="text-sm text-yellow-700">Selesaikan pembayaran agar pesanan diproses.</p>
                    </div>
                </div>
                <Link 
                    href={`/order/${order.order_number}/payment`}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-lg transition-colors whitespace-nowrap"
                >
                    Bayar Sekarang
                </Link>
            </div>
        )}

        {order.payment_status === 'waiting_approval' && (
            <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-5 flex items-start gap-4">
                <div className="bg-gray-100 p-2 rounded-full text-gray-600 mt-1 flex-shrink-0">
                    <Clock size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-gray-600 text-lg">Pembayaran Sedang Diverifikasi</h3>
                    <p className="text-gray-500 mt-1 leading-relaxed">
                        Bukti transfer Anda sudah diterima. Status pesanan akan otomatis berubah setelah pembayaran dikonfirmasi.
                    </p>
                </div>
            </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start mb-6 border-b pb-6">
            <div>
              <h2 className={`text-3xl font-bold mb-2 ${statusColors[order.order_status] || 'text-gray-800'}`}>
                Pesanan {statusOrder(order.order_status)}
              </h2>
              <p className="text-gray-600">Terima kasih, {order.customer_name}.</p>
              <div className="text-sm text-gray-500 block mt-2 flex items-center">
                Nomor Invoice: <strong className="text-gray-700 ml-2">{order.order_number}</strong> 
                <CopyButton text={order.order_number} textMessage="Nomor Invoice"/>
              </div>
              <span className="text-sm text-gray-500">
                Tanggal Pesanan: <LocalDate dateString={order.created_at} />
              </span>
            </div>
            {/* Tombol Download PDF */}
            {order.payment_status === 'paid' && (
                <a 
                  href={`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/${order.order_number}/invoice/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <FileText size={18} />
                  Unduh Invoice (PDF)
                </a>
            )}
          </div>
          
          {/* Status Pesanan */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Status Pesanan</h3>
            <StatusIndicator status={order.order_status} />

            {/* INFO RESI & TOMBOL TERIMA */}
            {['shipped', 'completed'].includes(order.order_status) && (
                <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3 w-full">
                            <div className="bg-green-100 p-2 rounded-full text-green-600 mt-1 flex-shrink-0">
                                {order.order_status === 'shipped' ? (<Truck size={24} /> ) : (<PackageCheck size={24}/>)}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-green-900">
                                    {order.order_status === 'completed' ? 'Pesanan Diterima' : 'Pesanan Sedang Dikirim'}
                                </h4>
                                <p className="text-green-700 text-sm mb-2">
                                    {order.order_status === 'completed' ? 'Pesanan Selesai' : 'Paket Anda sedang dalam perjalanan menggunakan kurir' }
                                    {order.order_status === 'shipped' && (<span className="font-semibold uppercase"> {order.shipping.courier || 'Ekspedisi'}.</span>)}
                                </p>
                                

                                {order.shipping.tracking_number && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-green-600">No. Resi:</span>
                                    <code className="font-mono text-sm font-medium text-gray-800 bg-white px-3 py-1 rounded border border-green-100 select-all">
                                        {order.shipping.tracking_number}
                                    </code>
                                    <CopyButton text={order.shipping.tracking_number} textMessage="No. Resi"/>
                                  </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {trackingNumber && (
                      <>
                        {/* KONDISI 1: JIKA GRAB -> Link External */}
                        {isGrab ? (
                           <div className="mt-4 border-t border-green-200 pt-4">
                              <a 
                                href={`https://express.grab.com/track/orders?ids=${trackingNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between w-full bg-white border border-green-200 px-4 py-3 rounded-lg hover:bg-green-100 transition-colors text-green-700 font-semibold"
                              >
                                <div className="flex items-center gap-3">
                                  <Navigation size={20} />
                                  <span>Lacak Driver Grab</span>
                                </div>
                                <ExternalLink size={18} />
                              </a>
                           </div>
                        ) 
                        
                        /* KONDISI 2: JIKA SUPPORTED COURIER -> Timeline Internal */
                        : isInternalTrackingAvailable ? (
                           <TrackingTimeline invoice={order.order_number} />
                        ) 
                        
                        /* KONDISI 3: KURIR LAIN -> Tidak muncul apa-apa (null) */
                        : null}
                      </>
                    )}

                    {order.order_status === 'shipped' && (
                        <div className="mt-4 border-t border-green-200 flex justify-end">
                             <CompleteOrderButton orderNumber={order.order_number} />
                        </div>
                    )}
                </div>
            )}
          </div>

          {/* Ringkasan Pesanan */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Ringkasan Pesanan</h3>
            <div className="space-y-4">
              {order.items.map((item,index) => (
                <div key={item.id || index} className="flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-gray-800">{item.product_name}</span>
                    <p className="text-sm text-gray-600">
                      {item.quantity} x {formatRupiah(item.price_at_purchase)}
                    </p>
                  </div>
                  <span className="font-semibold">{formatRupiah(item.total_price)}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Rincian Pembayaran & Pengiriman */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-8">
            {/* Alamat Pengiriman */}
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">Alamat Pengiriman</h3>
              <address className="not-italic text-gray-700">
                <strong className="block">{order.customer_name}</strong>
                <p>{order.customer_phone}</p>
                <p>{order.shipping.address_line}</p>
                <p>{order.shipping.district}, {order.shipping.city}</p>
                <p>{order.shipping.province}, {order.shipping.postal_code}</p>
              </address>
            </div>
            
            {/* Rincian Total */}
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">Rincian Pembayaran</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span>{formatRupiah(order.subtotal_amount)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Ongkos Kirim:</span>
                  <span>{formatRupiah(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Biaya Transaksi:</span>
                  <span>{formatRupiah(order.payment_gateway_fee)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Metode Pembayaran:</span>
                  <span className="font-medium text-gray-900 text-right">
                    {getPaymentMethodName(order.payment_method)}
                  </span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 border-t pt-2 mt-2">
                  <span>Total:</span>
                  <span>{formatRupiah(order.grand_total_amount)}</span>
                </div>
                <div className="flex justify-between items-center bg-gray-100 p-3 rounded-lg mt-2">
                  <span className="text-gray-600 font-medium">Status Pembayaran</span>
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                    ${order.payment_status === 'paid' ? 'bg-green-200 text-green-800' : 
                      order.payment_status === 'waiting_approval' ? 'bg-yellow-200 text-yellow-800' : 
                      'bg-gray-200 text-gray-800'}`}>
                    {order.payment_status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
      <div className="text-center mt-8">
        <p className="text-sm text-gray-500">
            Butuh bantuan?{' '}
            <a 
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
            >
                Hubungi Admin via WhatsApp
            </a>
        </p>
      </div>
    </div>
  );
}