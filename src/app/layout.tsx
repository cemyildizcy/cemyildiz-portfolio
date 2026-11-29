import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-body",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  weight: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono-code",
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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net",
    siteName: "Cem Yıldız",
    title: "Cem Yıldız | AI Ajan Sistemleri, Robotik Yazılım & Uygulamalı ML",
    description:
      "ESOGÜ Matematik ve Bilgisayar Bilimleri öğrencisi ve IEEE ESTÜ Earendil Rover Team yazılım ekibi üyesi Cem Yıldız'ın mühendislik portfolyosu.",
    images: [
      {
        url: "/images/profile.jpg",
        width: 400,
        height: 400,
        alt: "Cem Yıldız",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cem Yıldız | AI Ajan Sistemleri, Robotik Yazılım & Uygulamalı ML",
    description:
      "AI ajanları, otonom rover yazılımı, MATLAB/Simulink simülasyonları ve canlı ürünler.",
    images: ["/images/profile.jpg"],
  },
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
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <AppProviders>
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
