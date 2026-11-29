"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Cpu,
  FileText,
  FolderGit2,
  Languages,
  Moon,
  Rocket,
  Search,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { allProjects, pickText } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

interface CommandItem {
  id: string;
  group: "projects" | "tech" | "pages" | "actions";
  label: string;
  hint: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const { paletteOpen } = useApp();
  if (!paletteOpen) return null;
  return <CommandPaletteDialog />;
}

function CommandPaletteDialog() {
  const { closePalette, openCv, theme, toggleTheme, locale, toggleLocale } = useApp();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, []);

  const navigateWithQuery = useCallback(
    (params: Record<string, string>, hash?: string) => {
      const sp = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => sp.set(k, v));
      const url = `/${sp.toString() ? `?${sp.toString()}` : ""}${hash ? `#${hash}` : ""}`;
      if (pathname === "/") {
        window.history.replaceState(null, "", url);
        window.dispatchEvent(new CustomEvent("portfolio-url-sync"));
        if (hash) {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        router.push(url);
      }
      closePalette();
    },
    [pathname, router, closePalette],
  );

  const items = useMemo<CommandItem[]>(() => {
    const projectItems: CommandItem[] = allProjects.map((project) => ({
      id: `proj-${project.slug}`,
      group: "projects",
      label: pickText(project.title, locale),
      hint: project.archived
        ? locale === "tr"
          ? "Arşiv Vaka"
          : "Archive Case"
        : pickText(project.status, locale),
      keywords: `${project.slug} ${project.shortTitle} ${project.stack.join(" ")} ${project.category}`,
      icon: <FolderGit2 className="h-4 w-4 shrink-0" />,
      run: () => {
        if (project.archived) {
          router.push(project.caseHref);
          closePalette();
          return;
        }
        navigateWithQuery({ project: project.slug });
      },
    }));

    const techEntries: { label: string; filter: string; keywords: string }[] = [
      { label: "ROS 2 Jazzy & Gazebo Harmonic", filter: "robotics-sim", keywords: "ros2 gazebo rover robotics simulation" },
      { label: "MATLAB R2026a & Simulink", filter: "robotics-sim", keywords: "matlab simulink eews lstm signal" },
      { label: "Python, PPMI+PPR & Bubblewrap", filter: "ai-agents", keywords: "apex agent memory ppr mcdm python sandbox" },
      { label: "Kotlin & Jetpack Compose", filter: "product", keywords: "kotlin android compose room workmanager gundemai" },
      { label: "Expo / React Native & FSRS v4.5", filter: "product", keywords: "verba expo react native fsrs ast" },
      { label: "NumPy & scikit-learn Temporal ML", filter: "applied-ml", keywords: "numpy mlp bike demand ridge fashion-mnist" },
    ];

    const techItems: CommandItem[] = techEntries.map((tech, index) => ({
      id: `tech-${index}`,
      group: "tech",
      label: tech.label,
      hint: locale === "tr" ? "Teknoloji Filtresi" : "Tech Filter",
      keywords: tech.keywords,
      icon: <Code2 className="h-4 w-4 shrink-0" />,
      run: () => navigateWithQuery({ filter: tech.filter }, "projects"),
    }));

    const pageItems: CommandItem[] = [
      {
        id: "page-home",
        group: "pages",
        label: locale === "tr" ? "Ana Sayfa" : "Home",
        hint: "/",
        keywords: "home ana sayfa hero",
        icon: <Terminal className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/");
          closePalette();
        },
      },
      {
        id: "page-os",
        group: "pages",
        label: locale === "tr" ? "CemYildizOS — İkinci Beyin Kurulumu" : "CemYildizOS — Second Brain Setup",
        hint: "/os",
        keywords: "os cemyildizos second brain obsidian markdown agent",
        icon: <Cpu className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/os");
          closePalette();
        },
      },
      {
        id: "page-rover",
        group: "pages",
        label: locale === "tr" ? "Earendil Rover — Saha & Görev Vitrini" : "Earendil Rover — Field Showcase",
        hint: "/rover",
        keywords: "rover earendil arc26 robotics showcase",
        icon: <Rocket className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/rover");
          closePalette();
        },
      },
      {
        id: "page-lab",
        group: "pages",
        label: locale === "tr" ? "İnteraktif Lab (PID & FSRS Simülatörü)" : "Interactive Lab (PID & FSRS Simulator)",
        hint: "/#lab",
        keywords: "lab pid fsrs simulator experiment",
        icon: <Terminal className="h-4 w-4 shrink-0" />,
        run: () => {
          if (pathname === "/") {
            document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" });
          } else {
            router.push("/#lab");
          }
          closePalette();
        },
      },
      {
        id: "page-updates",
        group: "pages",
        label: locale === "tr" ? "Güncellemeler / Çalışma Günlüğü" : "Updates / Work Journal",
        hint: "/updates",
        keywords: "updates gunluk journal",
        icon: <FileText className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/updates");
          closePalette();
        },
      },
      {
        id: "page-blog",
        group: "pages",
        label: locale === "tr" ? "Teknik Yazılar" : "Technical Writing",
        hint: "/blog",
        keywords: "blog yazilar articles ml calibration cross validation",
        icon: <FileText className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/blog");
          closePalette();
        },
      },
      {
        id: "page-review-desk",
        group: "pages",
        label: locale === "tr" ? "AI İnceleme Masası (SSE)" : "AI Review Desk (SSE)",
        hint: "/ai-inceleme-masasi",
        keywords: "review desk sse inceleme masasi",
        icon: <Terminal className="h-4 w-4 shrink-0" />,
        run: () => {
          router.push("/ai-inceleme-masasi");
          closePalette();
        },
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: "action-cv",
        group: "actions",
        label: locale === "tr" ? "CV / Özgeçmiş Önizle (PDF)" : "Preview CV / Resume (PDF)",
        hint: "PDF",
        keywords: "cv resume ozgecmis pdf download",
        icon: <FileText className="h-4 w-4 shrink-0" />,
        run: () => {
          closePalette();
          openCv();
        },
      },
      {
        id: "action-theme",
        group: "actions",
        label:
          theme === "dark"
            ? locale === "tr"
              ? "Tema: Açık Moda Geç"
              : "Theme: Switch to Light Mode"
            : locale === "tr"
              ? "Tema: Koyu Moda Geç"
              : "Theme: Switch to Dark Mode",
        hint: theme === "dark" ? "DARK -> LIGHT" : "LIGHT -> DARK",
        keywords: "theme dark light tema mod",
        icon: theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />,
        run: () => {
          toggleTheme();
          closePalette();
        },
      },
      {
        id: "action-lang",
        group: "actions",
        label:
          locale === "tr"
            ? "Dil: English (EN) Arayüze Geç"
            : "Language: Türkçe (TR) Arayüze Geç",
        hint: locale.toUpperCase(),
        keywords: "language dil tr en english turkce",
        icon: <Languages className="h-4 w-4 shrink-0" />,
        run: () => {
          toggleLocale();
          closePalette();
        },
      },
      {
        id: "action-email",
        group: "actions",
        label:
          copiedNotice
            ? locale === "tr"
              ? "E-posta kopyalandı: cemyildizcy@hotmail.com"
              : "Copied: cemyildizcy@hotmail.com"
            : locale === "tr"
              ? "E-posta Kopyala (cemyildizcy@hotmail.com)"
              : "Copy Email (cemyildizcy@hotmail.com)",
        hint: "CLIPBOARD",
        keywords: "email copy contact iletisim mail",
        icon: copiedNotice ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />,
        run: () => {
          navigator.clipboard?.writeText("cemyildizcy@hotmail.com").catch(() => {});
          setCopiedNotice(true);
          setTimeout(() => closePalette(), 500);
        },
      },
      {
        id: "action-llms",
        group: "actions",
        label: "/llms.txt",
        hint: "AI AGENT SPEC",
        keywords: "llms txt markdown agent spec",
        icon: <FileText className="h-4 w-4 shrink-0" />,
        run: () => {
          window.open("/llms.txt", "_blank", "noopener,noreferrer");
          closePalette();
        },
      },
      {
        id: "action-github",
        group: "actions",
        label: "GitHub · github.com/cemyildizcy",
        hint: "EXTERNAL",
        keywords: "github code repos",
        icon: <ArrowUpRight className="h-4 w-4 shrink-0" />,
        run: () => {
          window.open("https://github.com/cemyildizcy", "_blank", "noopener,noreferrer");
          closePalette();
        },
      },
      {
        id: "action-linkedin",
        group: "actions",
        label: "LinkedIn · linkedin.com/in/cemyildizcy",
        hint: "EXTERNAL",
        keywords: "linkedin profile",
        icon: <ArrowUpRight className="h-4 w-4 shrink-0" />,
        run: () => {
          window.open("https://www.linkedin.com/in/cemyildizcy/", "_blank", "noopener,noreferrer");
          closePalette();
        },
      },
    ];

    return [...projectItems, ...techItems, ...pageItems, ...actionItems];
  }, [locale, theme, copiedNotice, pathname, router, closePalette, openCv, toggleTheme, toggleLocale, navigateWithQuery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  const safeActiveIndex = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  const groupLabels: Record<CommandItem["group"], string> = {
    projects: locale === "tr" ? "Projeler" : "Projects",
    tech: locale === "tr" ? "Teknolojiler" : "Technologies",
    pages: locale === "tr" ? "Sayfalar" : "Pages",
    actions: locale === "tr" ? "Hızlı Aksiyonlar" : "Quick Actions",
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
      );
      return;
    }
    if (event.key === "Enter" && filtered[safeActiveIndex]) {
      event.preventDefault();
      filtered[safeActiveIndex].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={locale === "tr" ? "Komut Paleti" : "Command Palette"}
      onClick={(e) => {
        if (e.target === e.currentTarget) closePalette();
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-[640px] overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-2xl"
        data-testid="command-palette"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              locale === "tr"
                ? "Proje, teknoloji, sayfa veya aksiyon ara..."
                : "Search projects, stack, pages, or actions..."
            }
            aria-label={locale === "tr" ? "Komut ara" : "Search commands"}
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label={locale === "tr" ? "Komut paletini kapat" : "Close command palette"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="listbox"
          aria-label={locale === "tr" ? "Sonuçlar" : "Results"}
          className="max-h-[60vh] overflow-y-auto p-2"
        >
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-[var(--ink-muted)]">
              {locale === "tr" ? "Eşleşen sonuç bulunamadı." : "No matching commands found."}
            </p>
          ) : (
            (["projects", "tech", "pages", "actions"] as const).map((group) => {
              const groupItems = filtered.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
                    {groupLabels[group]}
                  </div>
                  {groupItems.map((item) => {
                    const globalIndex = filtered.indexOf(item);
                    const isActive = globalIndex === safeActiveIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(globalIndex)}
                        onClick={() => item.run()}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          isActive
                            ? "bg-[var(--accent-soft)] text-[var(--ink-primary)]"
                            : "text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="text-[var(--accent-primary)]" aria-hidden="true">
                            {item.icon}
                          </span>
                          <span className="truncate font-medium">{item.label}</span>
                        </span>
                        <span className="shrink-0 font-mono-tech text-xs text-[var(--ink-muted)]">
                          {item.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 font-mono-tech text-xs text-[var(--ink-muted)]">
          <span>↑↓ {locale === "tr" ? "gezin" : "navigate"} · ↵ {locale === "tr" ? "seç" : "select"} · Esc {locale === "tr" ? "kapat" : "close"}</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
