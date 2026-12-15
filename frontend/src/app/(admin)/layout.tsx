import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Admin typography. Set on <html> so --font-admin is inherited by Radix portals, which render into <body>.
const inter = Inter({ variable: "--font-admin", subsets: ["latin"] });

// Shared default for every route. Admin routes override it in admin/layout.tsx.
export const metadata: Metadata = {
  title: "Bimgrafx",
  description: "Bimgrafx",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
