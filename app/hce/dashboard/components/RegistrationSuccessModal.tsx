'use client';

import { ShieldCheck, UserPlus, Copy } from 'lucide-react';
import QRCode from "react-qr-code";
import toast from 'react-hot-toast';

export default function RegistrationSuccessModal({ isOpen, onClose, data }: any) {
  if (!isOpen || !data) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Disalin ke clipboard');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <div className="bg-primary p-6 text-center text-white relative overflow-hidden">
            <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3 backdrop-blur-sm">
                <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-bold">Registrasi Berhasil!</h3>
            <p className="text-primary-100 text-sm">Dokter telah bergabung di Fukumi Medical</p>
        </div>

        <div className="p-6 space-y-6">
            <div className="text-center space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Referral QR Code</p>
                <div className="bg-white p-3 border-2 border-dashed border-gray-300 rounded-lg inline-block shadow-sm">
                    <div style={{ height: "auto", margin: "0 auto", maxWidth: 120, width: "100%" }}>
                        <QRCode
                            size={256}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            value={data.referral_link || ""} // URL dari data API
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                </div>
                <p className="text-sm font-mono font-bold text-primary">{data.referral_code}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 space-y-3">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <UserPlus size={12}/> Akses Login Dokter
                </p>
                
                <div className="space-y-1">
                    <p className="text-xs text-gray-400">Username / Email</p>
                    <div className="flex justify-between items-center bg-white border border-gray-200 px-3 py-2 rounded">
                        <span className="text-sm font-medium text-gray-700 truncate">{data.username}</span>
                        <button onClick={() => handleCopy(data.username)} className="text-gray-400 hover:text-primary"><Copy size={14}/></button>
                    </div>
                </div>

                <div className="space-y-1">
                    <p className="text-xs text-gray-400">Temporary Password</p>
                    <div className="flex justify-between items-center bg-white border border-gray-200 px-3 py-2 rounded">
                        <span className="text-sm font-mono font-bold text-gray-700">{data.password}</span>
                        <button onClick={() => handleCopy(data.password)} className="text-gray-400 hover:text-primary"><Copy size={14}/></button>
                    </div>
                </div>
            </div>
            
            <button onClick={onClose} className="w-full py-3 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 transition-colors">
                Tutup & Kembali
            </button>
        </div>
      </div>
    </div>
  );
}