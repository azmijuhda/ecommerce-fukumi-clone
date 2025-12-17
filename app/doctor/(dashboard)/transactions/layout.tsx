import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Riwayat Transaksi | Fukumi Healthcare",
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}