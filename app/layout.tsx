import "./globals.css";
import type { Metadata, Viewport } from "next";
import Navegacao from "@/components/Navegacao";
import RodapeLegal from "@/components/RodapeLegal";
import AjudaGuia from "@/components/AjudaGuia";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aurismed.com.br"),
  title: "Auris, registro clínico",
  description: "Registro clínico por voz com IA",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#070A07" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" translate="no">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <Navegacao />
        <main className="container">{children}</main>
        <RodapeLegal />
        <AjudaGuia />
      </body>
    </html>
  );
}
