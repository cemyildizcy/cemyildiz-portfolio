import React from "react";
import { SkipLink } from "@/components/layout/SkipLink";

/** Shell for the standalone apps (/erasmus, /ilactakip). The public site has its own layout in app/(site). */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink />
      <div id="main">{children}</div>
    </>
  );
}
