"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  FileCode2,
  FolderTree,
  GitBranch,
  Layers,
  Sparkles,
  Terminal,
  ArrowUpRight,
  Brain,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const BASE_PROMPT = `https://cemyildiz.net/os.md adresindeki CemYildizOS kurulum protokolünü eksiksiz oku ve sadece özetlemek yerine içindeki 5 adımlı interaktif kurulum sihirbazını doğrudan başlat.

Önce ortamı sessizce kontrol et, ardından bana kişiselleştirme sorularını (sistem adım, düşünme ortağımın adı/tonu, odak alanlarım, kurulum klasörü ve araçlarım) sor. Cevaplarıma göre kendi adımla ikinci beyin kasamı, tüm klasör/hafıza dosyalarını, AGENTS.md/CLAUDE.md süreklilik protokolünü ve global ajan bağlantısını otomatik kurup doğrula.`;

const STEPS = [
  {
    num: "01",
    title: "Ortam Keşfi",
    desc: "Ajan işletim sistemini, Git ve kurulu AI araçlarını (Claude Code, Codex, Antigravity, OpenCode, Cursor) sessizce tespit eder.",
  },
  {
    num: "02",
    title: "5 Kişiselleştirme Sorusu",
    desc: "Adını, sistem adını (<Adın>OS), düşünme ortağının adını ve tonunu, odak alanlarını ve kasa konumunu sorar.",
  },
  {
    num: "03",
    title: "Kasa & Klasör Mimarisi",
    desc: "Obsidian uyumlu 7 ana klasörü, Komuta Merkezi'ni, günlük logları ve Companion hafıza katmanını sıfırdan oluşturur.",
  },
  {
    num: "04",
    title: "Otomatik Süreklilik Motoru",
    desc: "AGENTS.md, CLAUDE.md ve global ajan köprüsünü yazar; her oturum sonunda hafızanın kendi kendini güncellemesini bağlar.",
  },
  {
    num: "05",
    title: "Git Yedekleme & Canlı Açılış",
    desc: "Yerel Git deposunu başlatır, ilk commit'i alır, dosyaları doğrular ve düşünme ortağın olarak ilk oturumu açar.",
  },
];

const MEMORY_LAYERS = [
  {
    file: "Core.md",
    role: "Derin Kimlik Çapası",
    desc: "Seni, çalışma biçimini, hedeflerini ve asistanın asla unutmaması gereken temel doğruları taşır.",
  },
  {
    file: "Last-Session.md",
    role: "Oturum Devir Kartı",
    desc: "Her anlamlı iş bittiğinde en üste yeni kart açar: ne yapıldı, hangi karar verildi, sonraki adım ne.",
  },
  {
    file: "Threads.md",
    role: "Açık Konular Takibi",
    desc: "Devam eden işlerini tek blokta yerinde güncel tutar; bitenleri Kapananlar arşivine taşır.",
  },
  {
    file: "Kurallar.md",
    role: "Bağlayıcı Düzeltmeler",
    desc: "“Bunu böyle yapma” dediğin anda kural tarihli olarak buraya yazılır; aynı hata tekrarlanmaz.",
  },
  {
    file: "knowledge/index.md",
    role: "Derlenmiş Bilgi Tabanı",
    desc: "Tekrar kullanılabilir kalıcı kavramlar ve aralarındaki gerekçeli bağlantılar burada birikir.",
  },
  {
    file: "Journal.md",
    role: "Dönüm Noktaları",
    desc: "Her sohbette değil, yalnız önemli ortak öğrenim ve kırılma anlarında kısa tarihli iz bırakır.",
  },
];

const VAULT_TREE = `<Adın>OS/
├── 📥 000-Inbox/Dump/           # Hızlı fikirler, ham yakalamalar
├── 🎯 100-Command-Center/
│   └── Dashboard.md             # Günlük ana sayfa ve aktif odak
├── 🏰 300-Projects/             # Proje notları, kararlar, yol haritaları
├── 🧠 500-Knowledge/            # Kalıcı notlar ve ders/iş bilgisi
├── 🛠️ 600-Arsenal/              # Araçlar, rehberler, kaynaklar
├── 🔮 850-Companion/            # İlişkisel hafıza ve süreklilik
│   ├── Core.md                  # Kimlik çapası
│   ├── Last-Session.md          # Oturum devir kartları
│   ├── Threads.md               # Açık konular
│   ├── Kurallar.md              # Bağlayıcı kurallar
│   └── Journal.md               # Dönüm noktaları
├── 📦 900-Archive/              # Biten veya park edilen işler
├── daily/YYYY-MM-DD.md          # Günlük oturum kayıtları
├── knowledge/                   # Derlenmiş kavramlar ve bağlantılar
├── AGENTS.md & CLAUDE.md        # Otomatik süreklilik protokolü
└── README.md                    # Kasa rehberi (cemyildiz.net/os)`;

const TOOLS = [
  "Antigravity",
  "Claude Code",
  "Codex CLI",
  "OpenCode",
  "Cursor",
  "Obsidian",
  "Git",
];

export function OsInstallClient() {
  const [customName, setCustomName] = useState("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const cleanName = customName.trim();
  const activePrompt = cleanName
    ? `${BASE_PROMPT}\n\n(Benim adım ${cleanName}; sistem adını "${cleanName}OS" olarak önerebilirsin.)`
    : BASE_PROMPT;

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText("https://cemyildiz.net/os.md");
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <main className="min-h-screen telemetry-grid-bg pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Hero */}
        <section className="border-b border-[var(--border-hairline)] pb-12">
          <div className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-mono-tech tracking-wider text-[var(--ink-muted)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--status-live)]"
              aria-hidden="true"
            />
            <span>CEMYILDIZ.NET/OS</span>
            <span className="opacity-40">·</span>
            <span>v1.0</span>
            <span className="opacity-40">·</span>
            <span className="text-[var(--ink-primary)]">
              TASARIM: CEM YILDIZ
            </span>
          </div>

          <h1 className="font-serif-display text-4xl leading-[1.06] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
            Kendi adınla büyüyen{" "}
            <span className="italic text-[var(--accent-primary)]">
              ikinci beyin
            </span>{" "}
            sistemi.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
            Her yeni sohbette seni unutan yapay zekâ yerine; kararlarını,
            projelerini, kurallarını ve öğrenimlerini düz Markdown dosyalarında
            tutan,{" "}
            <strong className="font-medium text-[var(--ink-primary)]">
              Obsidian + AI Ajan
            </strong>{" "}
            uyumlu kişisel işletim sistemi. Aşağıdaki tek promptu ajanına
            yapıştır; sistem kendi adınla (
            <code className="font-mono-tech text-sm text-[var(--ink-primary)]">
              &lt;Adın&gt;OS
            </code>
            ) otomatik kurulsun.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
            >
              {copiedPrompt ? (
                <>
                  <Check className="h-4 w-4" />
                  Kurulum Promptu Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Kurulum Promptunu Kopyala
                </>
              )}
            </button>

            <a
              href="/os.md"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-primary)]"
            >
              <FileCode2 className="h-4 w-4 text-[var(--accent-primary)]" />
              os.md Protokolünü İncele
              <ArrowUpRight className="h-4 w-4 opacity-70" />
            </a>
          </div>

          {/* 3 Core Pillars */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <Brain className="mb-2.5 h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Oturumlar Arası Süreklilik
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Her anlamlı oturum sonunda ne yaptığını, ne karar verdiğini ve
                sonraki adımı otomatik olarak devir kartına yazar.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <RefreshCw className="mb-2.5 h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Senin Adınla Kişiselleşir
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                İlk kurulumda adını, çalışma alanlarını ve düşünme ortağının
                tonunu sorar; tamamen sana özel bir kasa kurar.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <ShieldCheck className="mb-2.5 h-5 w-5 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                %100 Yerel Markdown &amp; Git
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Kapalı bulut hafızası yok. Tüm hafızan kendi bilgisayarında,
                Obsidian ile gezilebilir ve Git ile yedeklenebilir.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Prompt Box */}
        <section className="mt-12" aria-labelledby="prompt-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
                Hızlı Kurulum · Tek Adım
              </p>
              <h2
                id="prompt-heading"
                className="mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]"
              >
                Ajanına yapıştıracağın kurulum promptu
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="custom-os-name"
                className="text-xs text-[var(--ink-muted)]"
              >
                İsteğe bağlı adın:
              </label>
              <input
                id="custom-os-name"
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Örn. Ahmet"
                maxLength={24}
                className="min-h-[38px] w-36 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>
                  {cleanName ? `${cleanName}OS` : "<Adın>OS"} · Bootstrap Prompt
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono-tech text-xs text-[var(--ink-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--status-live)]" />
                      URL Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      cemyildiz.net/os.md
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded bg-[var(--accent-primary)] px-3 py-1 text-xs font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Promptu Kopyala
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre className="overflow-x-auto whitespace-pre-wrap p-5 font-mono-tech text-sm leading-relaxed text-[var(--ink-primary)]">
              {activePrompt}
            </pre>
          </div>

          <p className="mt-3 text-xs text-[var(--ink-muted)]">
            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Bu promptu <strong>Antigravity</strong>, <strong>Claude Code</strong>
            , <strong>Codex</strong>, <strong>OpenCode</strong> veya{" "}
            <strong>Cursor</strong> sohbetine yapıştırman yeterli. Ajan{" "}
            <code className="font-mono-tech text-[var(--ink-primary)]">
              cemyildiz.net/os.md
            </code>{" "}
            dosyasını okuyup kurulumu adım adım seninle birlikte tamamlar.
          </p>
        </section>

        {/* 5-Step Flow */}
        <section className="mt-16" aria-labelledby="steps-heading">
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            İnteraktif Kurulum Sihirbazı
          </p>
          <h2
            id="steps-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]"
          >
            Promptu gönderdiğinde arka planda ne olur?
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="flex flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <span className="font-mono-tech text-xs font-semibold text-[var(--accent-primary)]">
                  ADIM {step.num}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Architecture: Vault Tree + Memory Layers */}
        <section className="mt-16 grid gap-6 lg:grid-cols-2">
          {/* Left: Vault Tree */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="mb-3 flex items-center gap-2">
              <FolderTree className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Oluşturulan Kasa Mimarisi
              </h2>
            </div>
            <p className="mb-4 text-xs text-[var(--ink-muted)]">
              Kurulum bittiğinde Obsidian&apos;da &ldquo;Open folder as
              vault&rdquo; diyerek bu klasörü doğrudan açabilirsin.
            </p>
            <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 font-mono-tech text-xs leading-relaxed text-[var(--ink-primary)]">
              {VAULT_TREE}
            </pre>
          </div>

          {/* Right: Memory Layers */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Otomatik Hafıza Katmanları
              </h2>
            </div>
            <p className="mb-4 text-xs text-[var(--ink-muted)]">
              Ajan her oturum başında bu katmanları okur, anlamlı bir iş
              bittiğinde ise kullanıcı hatırlatmadan günceller.
            </p>
            <div className="space-y-3">
              {MEMORY_LAYERS.map((layer) => (
                <div
                  key={layer.file}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono-tech text-xs font-semibold text-[var(--accent-primary)]">
                      {layer.file}
                    </code>
                    <span className="text-[11px] font-medium text-[var(--ink-primary)]">
                      {layer.role}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {layer.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Compatible Tools & Attribution */}
        <section className="mt-12 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--ink-muted)]">
                <GitBranch className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Araçtan Bağımsız Açık Mimari</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {TOOLS.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tech text-xs text-[var(--ink-primary)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4 text-left sm:border-t-0 sm:pt-0 sm:text-right">
              <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                Mimari &amp; Protokol
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                Cem Yıldız ·{" "}
                <Link
                  href="/"
                  className="text-[var(--accent-primary)] underline-offset-4 hover:underline"
                >
                  cemyildiz.net
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
