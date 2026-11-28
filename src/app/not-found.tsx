import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[1120px] flex-col justify-center px-4 py-16 sm:px-6">
      <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
        HTTP 404 · NOT FOUND
      </p>
      <h1 className="mt-3 font-serif-display text-4xl font-normal text-[var(--ink-primary)] sm:text-5xl">
        Bu sayfa bulunamadı.
      </h1>
      <p className="mt-3 max-w-[48ch] text-sm text-[var(--ink-muted)]">
        Aradığın içerik taşınmış veya kaldırılmış olabilir.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline hover:opacity-90"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ana sayfaya dön</span>
        </Link>
      </div>
    </main>
  );
}
