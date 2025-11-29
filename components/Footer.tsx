import Link from "next/link"
import Image from 'next/image'
import { Phone } from "lucide-react";

function Footer() {
  const waNumber = "6281130777887"; 
  const message = "Halo Admin Fukumi, saya butuh bantuan.";
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  return (
    <footer className="bg-primary-dark text-white py-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              {/* <h3 className="text-xl font-bold mb-4">Fukumi</h3> */}
              <Image src="/fukumi-white.png" alt="Fukumi Logo" width={120} height={40} className="object-contain mb-4" />
              <p className="text-white ml-1">Selamat datang di FUKUMI Official Store! Cobain Beras FUKUMI yang memiliki tekstur, aroma, rasa seperti nasi dengan penyajian super praktis.</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Halaman</h3>
              <ul>
                <li><Link href="/" className="text-white hover:text-primary">Beranda</Link></li>
                <li><Link href="/shop" className="text-white hover:text-primary">Belanja</Link></li>
                <li><Link href="/track" className="text-white hover:text-primary">Lacak Pesanan</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Hubungi Kami</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <a 
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="flex items-center gap-2 text-white/80 hover:text-white group"
                  >
                    <div className="bg-white/10 p-1.5 rounded-full group-hover:bg-green-600 transition-colors">
                        <Phone size={16} />
                    </div>
                    <span>WhatsApp CS</span>
                  </a>
                </li>
                <li className="text-white/80">
                    Senin - Jumat<br/>
                    08.00 - 16.00 WIB
                </li>
                <li className="text-white/80">
                    Sabtu<br/>
                    08.00 - 13.00 WIB
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-bold mb-4">Ikuti kami</h3>
              <div className="flex space-x-4">
                <Link href="https://www.instagram.com/fukumi.id/" className="text-white hover:text-primary">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.85s-.011 3.584-.069 4.85c-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07s-3.584-.012-4.85-.07c-3.252-.148-4.771-1.691-4.919-4.919-.058-1.265-.069-1.645-.069-4.85s.011-3.584.069-4.85c.149-3.225 1.664-4.771 4.919-4.919 1.266-.058 1.644.07 4.85.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948s.014 3.667.072 4.947c.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072s3.667-.014 4.947-.072c4.358-.2 6.78-2.618 6.98-6.98.059-1.281.073-1.689.073-4.948s-.014-3.667-.072-4.947c-.2-4.358-2.618-6.78-6.98-6.98-1.281-.059-1.689-.073-4.948-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4s1.791-4 4-4 4 1.79 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44 1.441-.645 1.441-1.44-.645-1.44-1.441-1.44z" />
                  </svg>
                </Link>
                <Link href="https://www.tiktok.com/@fukumi.id/" className="text-white hover:text-primary">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </Link>
                <Link href="https://www.fukumi.co.id/" className="text-white hover:text-primary">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                  </svg>
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-white pt-4 text-center text-white">
            <p>&copy; {new Date().getFullYear()} Fukumi. All rights reserved.</p>
          </div>
        </div>
      </footer>
  )
}

export default Footer