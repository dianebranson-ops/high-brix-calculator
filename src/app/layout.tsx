import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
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
  title: "High Brix | Biological & High-Brix Soil Balancing",
  description:
    "Biological & High-Brix Soil Balancing Calculator (Reams / Morgan Method). Morgan & LaMotte soil balancing, crop °Brix targets, and foliar advice.",
  applicationName: "High Brix Calculator",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#132019",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${manrope.variable} antialiased`}>
        <div className="atmosphere min-h-dvh">{children}</div>
      </body>
    </html>
  );
}
