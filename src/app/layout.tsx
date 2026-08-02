import type { Metadata } from "next";
import { Manrope, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "EtudiaLab — Étudier. Pratiquer. Maîtriser.",
    template: "%s · EtudiaLab",
  },
  description:
    "EtudiaLab crée un parcours d'apprentissage guidé selon ton niveau, tes objectifs et ta maîtrise. Étudie, pratique, prouve ta maîtrise.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${manrope.variable} ${plexSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cloud-50 text-navy-500">{children}</body>
    </html>
  );
}
