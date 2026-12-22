"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";

export default function NotFound() {
  const { locale } = useApp();
  const tr = locale === "tr";
  return (
    <main id="icerik" className="page lost">
      <h1>{tr ? "Bu sayfa yok." : "This page doesn't exist."}</h1>
      <p className="lead">{tr ? "Taşınmış ya da kaldırılmış olabilir. Güncel projelerin hepsi ana sayfada." : "It may have moved or been removed. All current projects are on the home page."}</p>
      <Link className="btn" href="/">{tr ? "Ana sayfaya git" : "Go to the home page"}</Link>
    </main>
  );
}
