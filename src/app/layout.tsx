import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "BOZORCHA TJ — Бозори онлайн",
  description: "Бозори онлайн барои хариду фурӯши осон дар Тоҷикистон."
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#075b34" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tg"><body>{children}</body></html>;
}
