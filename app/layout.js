import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Footer from "@/components/Footer";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--display" });
const body = Figtree({ subsets: ["latin"], variable: "--body" });

export const metadata = {
  metadataBase: new URL("https://earningspoon.com"),
  title: "Earning Spoon | Global Micro-Talent Marketplace",
  description: "Hire students and homemakers for small jobs, with escrow protection.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="bg-ink font-sans text-cream antialiased">{children}<Footer /></body>
    </html>
  );
}
