"use client";

import React from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment();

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
