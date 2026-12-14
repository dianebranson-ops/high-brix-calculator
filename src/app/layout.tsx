import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "High Brix Calc | Biological & High-Brix Soil Balancing",
  description:
    "High Brix Calc — Biological & High-Brix Soil Balancing Calculator (Reams / Morgan Method). Morgan & LaMotte soil balancing, crop °Brix targets, and foliar advice.",
  applicationName: "High Brix Calc",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e7f1ea",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${manrope.variable} antialiased`}>
        <LanguageProvider>
          <div className="atmosphere min-h-dvh">{children}</div>
        </LanguageProvider>
      </body>
    </html>
  );
}
