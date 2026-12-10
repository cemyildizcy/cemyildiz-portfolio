"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Sparkles,
  Upload,
} from "lucide-react";
import type {
  BookRoiRow,
  ErasmusSection,
  ResourceItem,
  TacticCard,
} from "@/data/erasmus/types";
import type { ErasmusUserState, SyncMode } from "@/lib/erasmus/engine";

interface TacticsVaultViewProps {
  tactics: TacticCard[];
  bookRoi: BookRoiRow[];
  resources: ResourceItem[];
  state: ErasmusUserState;
  syncMode: SyncMode;
  vpsAvailable: boolean;
  onPracticeSection: (section: ErasmusSection) => void;
  onToggleBookTick: (rowId: string) => void;
  onExportJson: () => void;
  onImportJson: (rawText: string, mode: "merge" | "replace") => string | null;
  onOpenPinGate: () => void;
}

export function TacticsVaultView({
  tactics,
  bookRoi,
  resources,
  state,
  syncMode,
  vpsAvailable,
  onPracticeSection,
  onToggleBookTick,
  onExportJson,
  onImportJson,
  onOpenPinGate,
}: TacticsVaultViewProps) {
  const [bookFilter, setBookFilter] = useState<"all" | "ceviriyle_ogren_1" | "reader_at_work_1">("all");
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredBooks =
    bookFilter === "all"
      ? bookRoi
      : bookRoi.filter((r) => r.book === bookFilter);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const err = onImportJson(text, importMode);
      setImportStatus(
        err ? `Hata: ${err}` : `Yedek başarıyla içe aktarıldı (${importMode}).`,
      );
    } catch {
      setImportStatus("Dosya okunamadı.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* 1) 9 ESOGÜ BÖLÜMÜ — 15 SN HAP TAKTİK KARTLARI */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
            <h2 className="font-display text-base font-medium text-[var(--ink-primary)]">
              {tactics.length} ESOGÜ Bölümü · 15 Saniyelik Hap Taktikler
            </h2>
          </div>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            4 şık (A–D)
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {tactics.map((card) => (
            <article
              key={card.id}
              className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                  <span className="text-[var(--erasmus-accent)]">
                    {card.questionCount2024} SORU · {card.pointsWeight}P
                  </span>
                  <span className="rounded-[2px] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--ink-muted)]">
                    {card.priorityLabel}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-base font-medium text-[var(--ink-primary)]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                  {card.oneLiner}
                </p>

                <ul className="mt-2.5 space-y-1 text-xs text-[var(--ink-muted)]">
                  {card.algorithmSteps.slice(0, 3).map((s, idx) => (
                    <li key={idx} className="flex gap-1.5">
                      <span className="font-mono-tech text-[var(--erasmus-accent)]">
                        {idx + 1}.
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>

                {card.bustedMyth && (
                  <div className="mt-2.5 rounded-[2px] border-l-2 border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-2.5 py-1.5 text-[11px] text-[var(--ink-primary)]">
                    <strong className="font-mono-tech text-[var(--erasmus-warn)]">
                      Çürütülen Efsane:{" "}
                    </strong>
                    {card.bustedMyth}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onPracticeSection(card.section)}
                className="erasmus-btn-secondary mt-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 font-mono-tech text-xs"
              >
                <span>Bu Tipten 5 Soru Çöz</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 2) FİZİKSEL KİTAP ROI HARİTASI (TUT / HIZLI GEÇ / ATLA) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
            <h2 className="font-display text-base font-medium text-[var(--ink-primary)]">
              Kitap ROI Haritası (TUT / HIZLI GEÇ / ATLA)
            </h2>
          </div>

          <div className="flex gap-1">
            {[
              { id: "all" as const, label: "Tümü" },
              { id: "ceviriyle_ogren_1" as const, label: "Çeviriyle Öğren 1" },
              { id: "reader_at_work_1" as const, label: "Reader at Work 1" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookFilter(f.id)}
                className="rounded-[2px] border px-2 py-1 font-mono-tech text-[11px]"
                style={{
                  borderColor:
                    bookFilter === f.id
                      ? "var(--erasmus-accent)"
                      : "var(--border-hairline)",
                  backgroundColor:
                    bookFilter === f.id ? "var(--erasmus-accent-soft)" : "var(--bg-surface)",
                  color:
                    bookFilter === f.id ? "var(--ink-primary)" : "var(--ink-muted)",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          {filteredBooks.map((row) => {
            const checked = Boolean(state.bookTicks[row.id]);
            const badgeColor =
              row.decision === "TUT"
                ? "var(--status-live)"
                : row.decision === "HIZLI GEÇ"
                  ? "var(--erasmus-warn)"
                  : "var(--erasmus-danger)";

            return (
              <label
                key={row.id}
                className="flex cursor-pointer items-start gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleBookTick(row.id)}
                  className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-[2px] border px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                      style={{ borderColor: badgeColor, color: badgeColor }}
                    >
                      {row.decision}
                    </span>
                    <span className={`text-sm font-medium ${checked ? "line-through text-[var(--ink-muted)]" : "text-[var(--ink-primary)]"}`}>
                      {row.bookTitle} · {row.unitsOrTexts}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {row.topics} — <span className="text-[var(--ink-primary)]">{row.rule}</span>
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* 3) 11 DOĞRULANMIŞ TABLET PDF & ONLİNE KAYNAK */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
          <FileText className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
          <h2 className="font-display text-base font-medium text-[var(--ink-primary)]">
            Doğrulanmış Tablet PDF & Online Kaynaklar ({resources.length})
          </h2>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {resources.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  <span className="text-[var(--erasmus-accent)]">{res.code}</span>
                  <ExternalLink className="h-3.5 w-3.5 group-hover:text-[var(--ink-primary)]" aria-hidden="true" />
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                  {res.title}
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{res.description}</p>
              </div>
              <div className="mt-2 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                Kullanım: {res.phaseUsage}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4) VPS SENKRON / YEREL MOD / JSON YEDEKLEME */}
      <section className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="font-display text-base font-medium text-[var(--ink-primary)]">
              VPS Senkronizasyon & JSON Yedekleme
            </h2>
            <p className="mt-0.5 font-mono-tech text-xs text-[var(--ink-muted)]">
              Aktif Mod:{" "}
              <strong className="text-[var(--ink-primary)]">
                {syncMode === "vps" ? "VPS SQLite (PIN Korumalı)" : "Yerel Tarayıcı (localStorage)"}
              </strong>
            </p>
          </div>

          {vpsAvailable && syncMode === "local" && (
            <button
              type="button"
              onClick={onOpenPinGate}
              className="erasmus-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 font-mono-tech text-xs"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
              <span>4 Haneli PIN ile VPS&apos;e Bağlan</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            data-testid="export-json-btn"
            className="erasmus-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON Yedeği İndir</span>
          </button>

          <select
            value={importMode}
            onChange={(e) => setImportMode(e.target.value as "merge" | "replace")}
            aria-label="İçe aktarma modu"
            className="min-h-[40px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 font-mono-tech text-xs text-[var(--ink-primary)]"
          >
            <option value="merge">Birleştir (Merge)</option>
            <option value="replace">Üzerine Yaz (Replace)</option>
          </select>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            data-testid="import-json-btn"
            className="erasmus-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON Yedek Yükle</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {importStatus && (
          <p className="font-mono-tech text-xs text-[var(--erasmus-accent)]">
            {importStatus}
          </p>
        )}
      </section>
    </div>
  );
}
