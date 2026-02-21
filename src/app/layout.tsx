import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SafeCircle — Women Safety & Emergency",
  description: "AI-powered safety: trigger word, live location, trusted contacts, evidence backup.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "SafeCircle" },
};

export const viewport: Viewport = {
  themeColor: "#0a0e17",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="min-h-screen bg-security-bg text-security-muted-light font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
