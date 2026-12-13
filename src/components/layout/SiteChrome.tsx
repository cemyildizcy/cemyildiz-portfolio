"use client";

import React from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment();

  // ExoMind is an independent product site (exomind.tr). Using layout segment
  // instead of pathname guarantees zero portfolio chrome on both SSR and client
  // hydration even when served via host-based rewrites (/ and /docs on exomind.tr).
  if (segment === "exomind") {
    return <>{children}</>;
  }

  const isStandaloneApp = segment === "ilactakip" || segment === "erasmus";

  if (isStandaloneApp) {
    return (
      <>
        <SkipLink />
        <div id="main">{children}</div>
      </>
    );
  }

  return (
    <>
      <SkipLink />
      <Navbar />
      <div id="main">{children}</div>
      <Footer />
    </>
  );
}
