"use client";

import { useApp } from "@/components/providers/AppProviders";

export function SkipLink() {
  const { locale } = useApp();
  return (
    <a className="skip" href="#main">
      {locale === "tr" ? "İçeriğe geç" : "Skip to content"}
    </a>
  );
}
