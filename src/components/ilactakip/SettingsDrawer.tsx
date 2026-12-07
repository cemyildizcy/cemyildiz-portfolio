"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, KeyRound, Lock, RotateCcw, Upload, X } from "lucide-react";
import type { ExportPayload, Medication, SyncMode } from "@/lib/ilactakip/types";

interface SettingsDrawerProps {
  open: boolean;
  syncMode: SyncMode;
  archivedMedications: Medication[];
  onClose: () => void;
  onChangePin: (currentPin: string, newPin: string) => Promise<void>;
  onExport: () => Promise<ExportPayload>;
  onImport: (payload: {
    mode: "merge" | "replace";
    medications: Medication[];
    logs: ExportPayload["logs"];
  }) => Promise<void>;
  onUnarchive: (med: Medication) => Promise<void>;
  onLock: () => Promise<void>;
}

export function SettingsDrawer({
  open,
  syncMode,
  archivedMedications,
  onClose,
  onChangePin,
  onExport,
  onImport,
  onUnarchive,
  onLock,
}: SettingsDrawerProps) {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinMsg, setPinMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pinSaving, setPinSaving] = useState(false);

  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [backupMsg, setBackupMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    if (!/^\d{4}$/.test(currentPin) || !/^\d{4}$/.test(newPin)) {
      setPinMsg({ type: "err", text: "PIN kodları 4 rakamdan oluşmalıdır." });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg({ type: "err", text: "Yeni PIN tekrarı eşleşmiyor." });
      return;
    }

    setPinSaving(true);
    try {
      await onChangePin(currentPin, newPin);
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      setPinMsg({ type: "ok", text: "PIN güncellendi. Diğer oturumlar kapatıldı." });
    } catch {
      setPinMsg({ type: "err", text: "Mevcut PIN hatalı veya işlem başarısız." });
    } finally {
      setPinSaving(false);
    }
  };

  const handleExportClick = async () => {
    setBackupMsg(null);
    try {
      const data = await onExport();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ilactakip-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupMsg({ type: "ok", text: "JSON yedek dosyası indirildi." });
    } catch {
      setBackupMsg({ type: "err", text: "Yedek indirilemedi." });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ExportPayload>;
      if (!Array.isArray(parsed.medications) || !Array.isArray(parsed.logs)) {
        setBackupMsg({ type: "err", text: "Geçersiz yedek dosyası formatı." });
        return;
      }
      await onImport({
        mode: importMode,
        medications: parsed.medications,
        logs: parsed.logs,
      });
      setBackupMsg({
        type: "ok",
        text: `${parsed.medications.length} kayıt ve ${parsed.logs.length} doz geçmişi aktarıldı.`,
      });
    } catch {
      setBackupMsg({ type: "err", text: "Yedek dosyası okunamadı veya yüklenemedi." });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label="Ayarlar ve yedekleme"
      data-testid="settings-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[440px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Sistem & Güvenlik
            </p>
            <h2 className="font-display text-lg font-medium text-[var(--ink-primary)]">
              Ayarlar ve Yedekleme
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Sync info */}
          <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Senkronizasyon Durumu
            </h3>
            <p className="mt-2 text-sm text-[var(--ink-primary)]">
              {syncMode === "vps"
                ? "Özel VPS sunucusuna bağlı. Telefon ve bilgisayar arasında anlık senkronizasyon aktif."
                : "Sunucu bağlantısı henüz yapılandırılmadı. Veriler yalnızca bu tarayıcıda saklanıyor."}
            </p>
          </section>

          {/* Change PIN */}
          <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center gap-2">
              <KeyRound className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                PIN Değiştir
              </h3>
            </div>
            <form onSubmit={handlePinSubmit} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="pin-cur" className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                    Mevcut
                  </label>
                  <input
                    id="pin-cur"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[40px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-center font-mono-tech text-sm tracking-widest text-[var(--ink-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="pin-new" className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                    Yeni
                  </label>
                  <input
                    id="pin-new"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[40px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-center font-mono-tech text-sm tracking-widest text-[var(--ink-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="pin-confirm" className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                    Tekrar
                  </label>
                  <input
                    id="pin-confirm"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[40px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-center font-mono-tech text-sm tracking-widest text-[var(--ink-primary)]"
                  />
                </div>
              </div>

              {pinMsg && (
                <p
                  className="text-xs"
                  style={{
                    color:
                      pinMsg.type === "ok"
                        ? "var(--status-live)"
                        : "var(--accent-primary)",
                  }}
                >
                  {pinMsg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={pinSaving}
                className="min-h-[40px] w-full rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-50"
              >
                {pinSaving ? "Güncelleniyor..." : "PIN Kodunu Güncelle"}
              </button>
            </form>
          </section>

          {/* Export / Import */}
          <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <h3 className="mb-3 font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              JSON Yedekleme
            </h3>
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportClick}
                data-testid="export-json-btn"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>JSON Yedek İndir</span>
              </button>

              <div className="border-t border-[var(--border-hairline)] pt-3">
                <div className="mb-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>Yükleme modu:</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setImportMode("merge")}
                      className="rounded-[2px] border px-2 py-1 text-[11px]"
                      style={{
                        borderColor:
                          importMode === "merge"
                            ? "var(--accent-primary)"
                            : "var(--border-hairline)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      Birleştir
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode("replace")}
                      className="rounded-[2px] border px-2 py-1 text-[11px]"
                      style={{
                        borderColor:
                          importMode === "replace"
                            ? "var(--accent-primary)"
                            : "var(--border-hairline)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      Üzerine Yaz
                    </button>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>JSON Yedek Yükle</span>
                </button>
              </div>

              {backupMsg && (
                <p
                  className="text-xs"
                  style={{
                    color:
                      backupMsg.type === "ok"
                        ? "var(--status-live)"
                        : "var(--accent-primary)",
                  }}
                >
                  {backupMsg.text}
                </p>
              )}
            </div>
          </section>

          {/* Archived medications */}
          {archivedMedications.length > 0 && (
            <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <h3 className="mb-3 font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                Arşivlenenler ({archivedMedications.length})
              </h3>
              <ul className="divide-y divide-[var(--border-hairline)]">
                {archivedMedications.map((med) => (
                  <li
                    key={med.id}
                    className="flex items-center justify-between gap-2 py-2 text-xs"
                  >
                    <span className="truncate text-[var(--ink-muted)]">{med.name}</span>
                    <button
                      type="button"
                      onClick={() => void onUnarchive(med)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] px-2 text-[11px] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Geri Al</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Lock / Logout */}
          <div className="border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={async () => {
                onClose();
                await onLock();
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Çıkış Yap ve Kilitle</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
