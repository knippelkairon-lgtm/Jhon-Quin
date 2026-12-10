import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Espaço Jhon Quin",
  description: "Barbearia, moda masculina e produtos para cabelo e barba.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><body>{children}</body></html>);
}
