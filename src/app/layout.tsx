import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import "./globals.css";
import "./multiview.css";

export const metadata: Metadata = {
  title: { default: "BOZORCHA TJ — Бозори онлайни Тоҷикистон", template: "%s | BOZORCHA TJ" },
  description: "Маркетплейси Тоҷикистон — харид ва фурӯш дар як ҷой.",
  applicationName: "BOZORCHA TJ",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "BOZORCHA TJ" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#075b2c",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="tg">
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
