import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "BOZORCHA TJ — Бозори онлайнӣ Тоҷикистон", description: "Маркетплейси Тоҷикистон: маҳсулот, мағозаҳо ва фармоишҳо.", applicationName: "BOZORCHA TJ" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, themeColor: "#0b6e26" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="tg"><body>{children}</body></html>; }
