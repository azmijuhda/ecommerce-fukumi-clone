import apiClient from '@/lib/api';
import { FullOrder, ApiDetailResponse } from '@/types';
import { notFound } from 'next/navigation';
import { CheckCircle, Truck, Package, FileText, PackageSearch, XCircle, Link } from 'lucide-react';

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
        <div key={step.name} className="flex-1 text-center">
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

        <div className="bg-white rounded-lg shadow-lg p-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start mb-6 border-b pb-6">
            <div>
              <h2 className={`text-3xl font-bold mb-2 ${statusColors[order.order_status] || 'text-gray-800'}`}>
                Pesanan {statusOrder(order.order_status)}
              </h2>
              <p className="text-gray-600">Terima kasih, {order.customer_name}.</p>
              <span className="text-sm text-gray-500 block mt-2">
                Nomor Invoice: <strong className="text-gray-700">{order.order_number}</strong>
              </span>
              <span className="text-sm text-gray-500">
                Tanggal Pesanan: {formatDate(order.created_at)}
              </span>
            </div>
            {/* Tombol Download PDF */}
            <a 
              href={`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/${order.order_number}/invoice/download`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 md:mt-0 bg-primary-dark hover:bg-black text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
            >
              <FileText size={18} />
              Unduh Invoice (PDF)
            </a>
          </div>
          
          {/* Status Pesanan */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Status Pesanan</h3>
            <StatusIndicator status={order.order_status} />
          </div>

          {/* Ringkasan Pesanan */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Ringkasan Pesanan</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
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
                <div className="flex justify-between text-xl font-bold text-gray-900 border-t pt-2 mt-2">
                  <span>Total:</span>
                  <span>{formatRupiah(order.grand_total_amount)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Status Pembayaran:</span>
                  <span className={`font-semibold capitalize ${paymentStatusColors[order.payment_status] || 'text-gray-700'}`}>
                    {order.payment_status}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}