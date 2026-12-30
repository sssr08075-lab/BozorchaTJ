import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BOZORCHA TJ — Бозори онлайни Тоҷикистон",
    template: "%s | BOZORCHA TJ",
  },
  description: "Маркетплейси Тоҷикистон — харид ва фурӯш дар як ҷой.",
  applicationName: "BOZORCHA TJ",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BOZORCHA TJ",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#075b2c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="tg">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
