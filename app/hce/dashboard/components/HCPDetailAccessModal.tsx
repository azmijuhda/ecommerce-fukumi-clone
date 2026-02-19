'use client';

import { UserPlus, Copy, QrCode, ExternalLink } from 'lucide-react';
import QRCode from "react-qr-code";
import toast from 'react-hot-toast';

export default function HCPDetailAccessModal({ isOpen, onClose, data }: any) {
    if (!isOpen || !data) return null;

    const handleCopy = (text: string) => {
        if (!text) {
            toast.error('Data kosong');
            return;
        }
        navigator.clipboard.writeText(text);
        toast.success('Disalin ke clipboard');
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">

                {/* Header Modal - Disesuaikan untuk Mode View */}
                <div className="bg-primary p-6 text-center text-white relative overflow-hidden">
                    <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3 backdrop-blur-sm shadow-inner">
                        <QrCode size={32} />
                    </div>
                    <h3 className="text-xl font-bold truncate">{data.name}</h3>
                    <p className="text-primary-100 text-sm mt-1">{data.type} • {data.speciality_1 || 'Umum'}</p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Bagian QR Code */}
                    <div className="text-center space-y-2">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Referral QR Code</p>
                        <div className="bg-white p-3 border-2 border-dashed border-gray-300 rounded-lg inline-block shadow-sm">
                            <div style={{ height: "auto", margin: "0 auto", maxWidth: 120, width: "100%" }}>
                                <QRCode
                                    size={256}
                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                    // Pastikan endpoint API get-hcp Anda mengembalikan referral_link & referral_code
                                    value={data.data_doctor.referral_link || "https://fukumi.co.id"}
                                    viewBox={`0 0 256 256`}
                                />
                            </div>
                        </div>
                        <button
                            onClick={() => handleCopy(data.data_doctor.referral_link || '')}
                            className="text-sm font-mono font-bold text-primary bg-green-50 py-1 px-4 rounded-full inline-flex items-center gap-2 mt-2 border border-green-100 hover:bg-green-100 transition-colors group"
                        >
                            <span className="">{data.data_doctor.referral_link || 'KODE-TIDAK-TERSEDIA'}</span>
                            <Copy size={14} className="text-primary/60 group-hover:text-primary shrink-0" />
                        </button>
                    </div>

                    {/* Bagian Akses Login */}
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 space-y-3">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <UserPlus size={12} /> Akses Login Dokter
                        </p>

                        <div className="space-y-1">
                            <p className="text-xs text-gray-400">URL Login Portal</p>
                            <div className="flex justify-between items-center bg-white border border-gray-200 px-3 py-2 rounded">
                                <span className="text-sm font-medium text-blue-600 truncate">
                                    ecommerce.fukumi.co.id/doctor/login
                                </span>
                                <div className="flex items-center gap-3">
                                    {/* Tombol Copy Link */}
                                    <button
                                        onClick={() => handleCopy('https://ecommerce.fukumi.co.id/doctor/login')}
                                        className="text-gray-400 hover:text-primary transition-colors"
                                        title="Salin Link"
                                    >
                                        <Copy size={14} />
                                    </button>

                                    {/* Garis Pemisah Kecil */}
                                    <div className="w-px h-4 bg-gray-200"></div>

                                    {/* Tombol Buka di Tab Baru */}
                                    <a
                                        href="https://ecommerce.fukumi.co.id/doctor/login"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-400 hover:text-blue-600 transition-colors"
                                        title="Buka di Tab Baru"
                                    >
                                        <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs text-gray-400">Username</p>
                            <div className="flex justify-between items-center bg-white border border-gray-200 px-3 py-2 rounded">
                                <span className="text-sm font-medium text-gray-700 truncate">{data.data_doctor.username || '-'}</span>
                                <button onClick={() => handleCopy(data.data_doctor.username)} className="text-gray-400 hover:text-primary transition-colors"><Copy size={14} /></button>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs text-gray-400">Password</p>
                            <div className="flex justify-between items-center bg-white border border-gray-200 px-3 py-2 rounded">
                                {/* Jika API list tidak mengembalikan password, tampilkan pesan tersembunyi */}
                                <span className="text-sm font-mono font-bold text-gray-700">{data.data_doctor.password ? data.data_doctor.password : '********'}</span>
                                <button onClick={() => handleCopy(data.data_doctor.password)} disabled={!data.data_doctor.password} className="text-gray-400 hover:text-primary transition-colors disabled:opacity-30"><Copy size={14} /></button>
                            </div>
                        </div>
                    </div>

                    <button onClick={onClose} className="w-full py-3 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-md">
                        Tutup & Kembali
                    </button>
                </div>
            </div>
        </div>
    );
}