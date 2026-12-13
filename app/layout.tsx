import type { Metadata } from "next";
import "./globals.css";
import HeroVideo from "@/components/HeroVideo";
import SetasNav from "@/components/SetasNav";
export const metadata: Metadata = {
  title: "Espaço Jhon Quin",
  description: "Barbearia, moda masculina e produtos para cabelo e barba.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500&family=Playfair+Display:ital,wght@1,400;1,500&display=swap" rel="stylesheet" />
      </head>
      <body><HeroVideo />{children}<SetasNav /></body>
    </html>
  );
}
