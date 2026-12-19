import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoolPlacesGIS · Интерактивный гид по Алматы",
  description:
    "Городской гид с интерактивной картой Алматы: события, интересные заведения, горные панорамы, исторические места и прогулочные маршруты.",
};

export default function RootLayout({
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
