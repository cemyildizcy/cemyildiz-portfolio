import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { AppProviders } from "@/components/providers/AppProviders";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "../globals.css";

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
  icons: {
    icon: "/favicon.ico",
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

const initScript = `(function(){try{if(!/exomind\\.tr$/i.test(location.hostname)&&location.pathname.indexOf("/exomind")!==0){var t=localStorage.getItem("cemyildiz-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}else{document.documentElement.setAttribute("data-theme","dark");}var l=localStorage.getItem("cemyildiz-lang");if(l==="en"||l==="tr"){document.documentElement.setAttribute("lang",l);}}}catch(e){if(!/exomind\\.tr$/i.test(location.hostname)&&location.pathname.indexOf("/exomind")!==0){document.documentElement.setAttribute("data-theme","dark");}}})();`;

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
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <AppProviders>
          <SiteChrome>{children}</SiteChrome>
        </AppProviders>
      </body>
    </html>
  );
}
