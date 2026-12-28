import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HCP Cashback & Order | Fukumi Healthcare",
};

export default function HceCashbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
