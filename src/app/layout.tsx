import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cemyildiz.net"),
  title: {
    default: "Cem Yıldız | AI Ajan Sistemleri, Robotik Yazılım & Uygulamalı ML",
    template: "%s | Cem Yıldız",
  },
  description:
    "ESOGÜ Matematik ve Bilgisayar Bilimleri öğrencisi ve IEEE ESTÜ Earendil Rover Team yazılım ekibi üyesi Cem Yıldız'ın portfolyosu: AI ajanları, robotik simülasyon, uygulamalı ML ve canlı ürünler.",
};

const initScript = `(function(){try{var t=localStorage.getItem("cemyildiz-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}else{document.documentElement.setAttribute("data-theme","dark");}var l=localStorage.getItem("cemyildiz-lang");if(l==="en"||l==="tr"){document.documentElement.setAttribute("lang",l);}}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <AppProviders>
          <div className="noise-overlay" aria-hidden="true" />
          <a className="skip" href="#main">
            İçeriğe geç
          </a>
          <Navbar />
          <div id="main">{children}</div>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
