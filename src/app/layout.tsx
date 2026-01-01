import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: "2025 Anı Özeti 💕",
  description: "Seninle geçen yılımızın hikayesi",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💝</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
  openGraph: {
    title: "2025 Anı Özeti 💕",
    description: "Seninle geçen yılımızın hikayesi",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 1200,
        alt: "2025 Anı Özeti",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "2025 Anı Özeti 💕",
    description: "Seninle geçen yılımızın hikayesi",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0f0a1a',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased bg-bg-deep text-white">
        {children}
      </body>
    </html>
  );
}
