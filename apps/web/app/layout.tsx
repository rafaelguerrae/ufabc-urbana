import type { Metadata } from "next";
import { IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Serif for titles and lesson headings, a readable sans for the interface and body text.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", display: "swap" });

export const metadata: Metadata = {
  title: "UFABC Urbana",
  description: "Descubra por que algumas partes de São Paulo, São Bernardo do Campo e Santo André são mais quentes e como a vegetação se relaciona com o calor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${serif.variable}`}>
      <body cz-shortcut-listen="true">
        {children}
      </body>
    </html>
  );
}
