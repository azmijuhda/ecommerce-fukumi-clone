import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pencairan Cashback | Fukumi Healthcare",
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}