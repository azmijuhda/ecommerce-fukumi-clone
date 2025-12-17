import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login Dokter | Fukumi Healthcare",
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}