import Link from "next/link"
import Image from 'next/image'
import { Phone, Instagram } from "lucide-react";

function Footer() {
  const waNumber = "6281130777887";
  const message = "Halo Admin Fukumi, saya butuh bantuan.";
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  return (
    <footer className="bg-[#0E5B31] text-white/80 py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">

          {/* Kolom 1: Brand & About */}
          <div className="md:col-span-4 lg:col-span-5 pr-0 md:pr-8">
            <Link href="/">
              <Image src="/fukumi-white.png" alt="Fukumi Logo" width={140} height={48} className="object-contain mb-6 opacity-90 hover:opacity-100 transition-opacity" />
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              Selamat datang di <span className="font-semibold text-white">FUKUMI Official Store!</span> Cobain Beras FUKUMI yang memiliki tekstur, aroma, dan rasa seperti nasi dengan penyajian super praktis.
            </p>
          </div>

          {/* Kolom 2: Quick Links */}
          <div className="md:col-span-3 lg:col-span-2">
            <h3 className="text-white font-semibold mb-6 tracking-wide uppercase text-sm">Halaman</h3>
            <ul className="space-y-4">
              {['Beranda', 'Belanja', 'Lacak Pesanan'].map((item, i) => {
                const paths = ['/', '/shop', '/track'];
                return (
                  <li key={i}>
                    <Link
                      href={paths[i]}
                      className="group flex items-center text-sm text-white/70 hover:text-white transition-colors duration-300"
                    >
                      {/* Garis animasi diubah ke putih agar terlihat di background hijau */}
                      <span className="w-0 h-[1px] bg-white mr-0 group-hover:w-3 group-hover:mr-2 transition-all duration-300"></span>
                      {item}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Kolom 3: Contact & CS */}
          <div className="md:col-span-5 lg:col-span-3">
            <h3 className="text-white font-semibold mb-6 tracking-wide uppercase text-sm">Hubungi Kami</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Tombol WA disesuaikan: outline putih, hover jadi putih dengan text hijau
                  className="inline-flex items-center gap-3 bg-white/10 hover:bg-white border border-white/20 hover:border-white px-4 py-2.5 rounded-lg text-white hover:text-[#0E5B31] transition-all duration-300 group w-fit shadow-sm"
                >
                  <div className="group-hover:scale-110 transition-transform">
                    <Phone size={18} />
                  </div>
                  <span className="font-medium tracking-wide">WhatsApp CS</span>
                </a>
              </li>
              <li className="flex gap-3 text-white/70 pt-2">
                <span className="mt-0.5 text-white/50">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </span>
                <div>
                  <p className="text-white/90 font-medium">Senin - Jumat</p>
                  <p>08.00 - 16.00 WIB</p>
                </div>
              </li>
              <li className="flex gap-3 text-white/70">
                <span className="mt-0.5 text-white/50">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </span>
                <div>
                  <p className="text-white/90 font-medium">Sabtu</p>
                  <p>08.00 - 13.00 WIB</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Social Media */}
          <div className="md:col-span-12 lg:col-span-2">
            <h3 className="text-white font-semibold mb-6 tracking-wide uppercase text-sm mt-6 lg:mt-0">Ikuti Kami</h3>
            <div className="flex space-x-4">
              <Link href="https://www.instagram.com/fukumi.id/" className="bg-white/10 p-2.5 rounded-full hover:bg-white hover:-translate-y-1 transition-all duration-300 text-white hover:text-[#0E5B31] shadow-sm">
                <Instagram size={18} />
              </Link>
              <Link href="https://www.tiktok.com/@fukumi.id/" className="bg-white/10 p-2.5 rounded-full hover:bg-white hover:-translate-y-1 transition-all duration-300 text-white hover:text-[#0E5B31] shadow-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" /></svg>
              </Link>
              <Link href="https://www.fukumi.co.id/" className="bg-white/10 p-2.5 rounded-full hover:bg-white hover:-translate-y-1 transition-all duration-300 text-white hover:text-[#0E5B31] shadow-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" /></svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="mt-16 pt-8 border-t border-white/20 flex flex-col md:flex-row items-center justify-between text-sm text-white/60">
          <p>&copy; {new Date().getFullYear()} Fukumi Official Store. All rights reserved.</p>
          <p className="mt-2 md:mt-0 tracking-wide">PT ASIA PRIMA KONJAC</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer