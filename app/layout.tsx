import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Shopify Sales Dashboard",
  description: "Sales and returns analytics for the May–October 2025 store order history."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}