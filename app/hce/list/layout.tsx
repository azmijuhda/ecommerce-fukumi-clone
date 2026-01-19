import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masterlist HCI & HCP | Fukumi Healthcare",
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}