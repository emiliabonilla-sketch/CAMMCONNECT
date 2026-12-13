import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAM UEES Connect | Triaje Legal IA y Cotizador — Centro de Arbitraje y Mediación UEES",
  description:
    "Plataforma digital de triaje legal con inteligencia artificial, simulador transparente de costos y tiempos, y generador de solicitudes para el Centro de Arbitraje y Mediación de la Universidad Espíritu Santo (CAM UEES) en Ecuador.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-[#002B5B] selection:text-white">
        {children}
      </body>
    </html>
  );
}
