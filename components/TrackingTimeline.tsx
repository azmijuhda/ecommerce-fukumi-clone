'use client';

import { useState } from 'react';
import apiClient from '@/lib/api';
import { ChevronDown, ChevronUp, MapPin, Loader2, AlertCircle, Navigation } from 'lucide-react';

interface TrackingHistory {
  date: string;
  desc: string;
  location: string;
}

interface TrackingData {
  summary: {
    awb: string;
    courier: string;
    status: string;
    date: string;
    desc: string;
  };
  detail: {
    origin: string;
    destination: string;
    shipper: string;
    receiver: string;
  };
  history: TrackingHistory[];
}

interface TrackingResponse {
  status: boolean;
  data: TrackingData;
}

export default function TrackingTimeline({ invoice }: { invoice: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. STATE BARU: Untuk mengatur expand/collapse detail history
  const [showAllHistory, setShowAllHistory] = useState(false);
  const INITIAL_DISPLAY_COUNT = 6; // Batas jumlah baris awal

  const fetchTracking = async () => {
    if (data || loading) {
      setIsOpen(!isOpen);
      return;
    }

    setIsOpen(true);
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post<TrackingResponse>(`/order/${invoice}/track`);
      if (response.data.status) {
        setData(response.data.data);
      } else {
        setError('Data pelacakan tidak ditemukan.');
      }
    } catch (err) {
      setError('Gagal memuat data pelacakan. Silakan coba lagi nanti.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 2. HELPER: Menentukan data mana yang ditampilkan
  const historyToDisplay = data 
    ? (showAllHistory ? data.history : data.history.slice(0, INITIAL_DISPLAY_COUNT))
    : [];

  return (
    <div className="mt-4 border-t border-green-200 pt-4">
      <button
        onClick={fetchTracking}
        className="flex items-center justify-between w-full bg-white border border-green-200 px-4 py-3 rounded-lg hover:bg-green-50 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <Navigation className="text-primary group-hover:scale-110 transition-transform" size={20} />
          <span className="font-semibold text-gray-700">Lacak Pengiriman</span>
        </div>
        {isOpen ? <ChevronUp size={20} className="text-gray-500" /> : <ChevronDown size={20} className="text-gray-500" />}
      </button>

      {isOpen && (
        <div className="mt-3 bg-white border border-gray-100 rounded-lg p-5 shadow-sm animate-fade-in-down">
          
          {loading && (
            <div className="flex items-center justify-center py-8 text-gray-500">
              <Loader2 className="animate-spin mr-2" /> Memuat status pengiriman...
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {!loading && !error && data && (
            <div className="space-y-6">
              {/* Summary Header */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm border-b pb-4">
                <div>
                  <p className="text-gray-500">Kurir</p>
                  <p className="font-bold text-gray-800 uppercase">{data.summary.courier}</p>
                </div>
                <div>
                  <p className="text-gray-500">No. Resi</p>
                  <p className="font-bold text-gray-800">{data.summary.awb}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status Terkini</p>
                  <span className="inline-block bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-bold mt-1">
                    {data.summary.status}
                  </span>
                </div>
                <div>
                    <p className="text-gray-500">Update Terakhir</p>
                    <p className="text-gray-800">{data.summary.date}</p>
                </div>
              </div>

              {/* Rute */}
              {data.detail.origin && (
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-md">
                  <MapPin size={14} className="flex-shrink-0" />
                  <div className="flex-1 truncate">
                      <span className="font-semibold">{data.detail.origin}</span>
                      <span className="mx-2">➝</span>
                      <span className="font-semibold">{data.detail.destination}</span>
                  </div>
                </div>
              ) }
              

              {/* Timeline History */}
              <div className="relative pl-4 border-l-2 border-gray-200 space-y-6">
                
                {/* 3. MAPPING DATA YANG SUDAH DI-SLICE */}
                {historyToDisplay.map((hist, index) => (
                  <div key={index} className="relative">
                    {/* Dot Indicator */}
                    <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white 
                        ${index === 0 ? 'bg-primary ring-1 ring-primary/20' : 'bg-gray-300'}`} 
                    />
                    
                    <div>
                      <p className={`text-sm ${index === 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-600'}`}>
                        {hist.desc}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {hist.date} {hist.location && `• ${hist.location}`}
                      </p>
                    </div>
                  </div>
                ))}

              </div>

              {/* 4. TOMBOL TOGGLE (Hanya muncul jika data > 6) */}
              {data.history.length > INITIAL_DISPLAY_COUNT && (
                 <div className="pl-4 pt-2">
                    <button 
                        onClick={() => setShowAllHistory(!showAllHistory)}
                        className="text-sm font-semibold text-primary hover:text-primary-dark hover:underline flex items-center gap-1 transition-colors"
                    >
                        {showAllHistory ? (
                            <>
                                <ChevronUp size={16} /> Sembunyikan Detail
                            </>
                        ) : (
                            <>
                                <ChevronDown size={16} /> Lihat {data.history.length - INITIAL_DISPLAY_COUNT} riwayat lainnya...
                            </>
                        )}
                    </button>
                 </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
  );
}