import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppProviders } from "@/components/providers/AppProviders";
import { Header, Footer } from "@/components/site/Chrome";
import "./site.css";

const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--mona" });

const TITLE = "Cem Yıldız: yapay zekâ ajanları, robotik ve uygulamalar";
const DESCRIPTION =
  "Eskişehir'de matematik ve bilgisayar bilimleri okuyan Cem Yıldız'ın projeleri: ExoMind, Earendil Rover, LOBİ 6, deprem erken uyarı modeli ve GündemAI.";

export const metadata: Metadata = {
  metadataBase: new URL("https://cemyildiz.net"),
  title: { default: TITLE, template: "%s | Cem Yıldız" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net",
    siteName: "Cem Yıldız",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/masa/og.jpg", width: 1200, height: 630, alt: "Cem Yıldız'ın beş projesi, renkli bir masanın üzerinde" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/masa/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#0e1640" };

// The saved language is applied before paint so screen readers get the right voice.
const LANG = `try{var l=localStorage.getItem("cemyildiz-lang");if(l==="en"||l==="tr")document.documentElement.lang=l}catch(e){}`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning className={mona.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG }} />
      </head>
      <body>
        <AppProviders>
          <Header />
          {children}
          <Footer />
        </AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
