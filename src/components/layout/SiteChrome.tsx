"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandaloneApp =
    (pathname?.startsWith("/ilactakip") ||
      pathname?.startsWith("/erasmus") ||
      pathname?.startsWith("/exomind")) ??
    false;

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
