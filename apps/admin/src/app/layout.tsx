import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoolPlacesGIS Admin · Управление местами и ивентами",
  description: "Закрытая панель администратора городского гида Алматы",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
