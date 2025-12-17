import type { Metadata } from 'next'
import { Exo_2, Geist_Mono } from "next/font/google";
import './globals.css'
import { Toaster } from 'react-hot-toast'

const exo2 = Exo_2({
  subsets: ["latin"],
  variable: "--font-sans",
  display: 'swap',
  weight: ['400', '500', '700'],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: 'Fukumi Store',
  description: 'E-commerce Beras Porang',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${exo2.variable} ${geistMono.variable}`}>
      <body>            
            {children}
            <Toaster position="top-center" /> 
      </body>
    </html>
  )
}