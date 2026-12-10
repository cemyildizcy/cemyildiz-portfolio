"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Compass,
  Lightbulb,
  Target,
  X,
} from "lucide-react";

interface OnboardingGuideProps {
  open: boolean;
  onClose: () => void;
}

interface GuideStep {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  bullets: { label: string; detail: string }[];
  tip: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: "plan",
    tag: "ADIM 01 / 04",
    title: "42 Günlük Plan Nasıl İşler?",
    subtitle:
      "Her gün tek bir ekranda sırayla ilerlersin. Ne çalışacağım derdi olmadan günde 60–90 dakika ritim tuttur.",
    icon: Compass,
    bullets: [
      {
        label: "1. Isınma & Video",
        detail: "Günün konusunu kısa özet veya video ile hızlıca kavra, tikle.",
      },
      {
        label: "2. Kitap & Kaynak",
        detail: "O günün hedefli sayfa/taktik kutusunu tamamla.",
      },
      {
        label: "3. Kelime Kartları",
        detail: "Sınavda en sık çıkan akademik kelimeleri aralıklı tekrar ile pekiştir.",
      },
      {
        label: "4. Günlük Test",
        detail: "Günün 4 şıklı sorularını çöz, günü kapat ve çalışma serini uzat.",
      },
    ],
    tip: "Yoğun olduğun günlerde 'Kurtarma Modu'nu seçip sadece çekirdek adımlarla serini koruyabilirsin.",
  },
  {
    id: "autopsy",
    tag: "ADIM 02 / 04",
    title: "Soru & Yanlış Öğrenme Döngüsü",
    subtitle:
      "Yanlış yapmak puan kaybı değil, en hızlı net artışıdır. Sistem her hatanı otomatik yakalar ve öğretir.",
    icon: Lightbulb,
    bullets: [
      {
        label: "Anında Mini Konu Özeti",
        detail:
          "Bir soruyu yanlış yaptığında doğru cevabın altında Kilit Kural, 2–3 cümlelik Türkçe özet, 2 örnek ve yaygın tuzak otomatik açılır.",
      },
      {
        label: "24 Saatlik Yanlış Otopsisi",
        detail:
          "Yanlış yaptığın soru Otopsi kuyruğuna düşer. 24 saat sonra tekrar çözersin; üst üste 2 kez doğru yapınca kalıcı olarak kapanır.",
      },
      {
        label: "Zayıf Konu Radarı",
        detail:
          "Sistem en çok hata yaptığın bölümleri öne çıkarır ve tek tıkla hedef pratik başlatmanı sağlar.",
      },
    ],
    tip: "Doğru yaptığın sorularda da tek tıkla 'Konu Özetini Gör' diyerek kuralı tazeleyebilirsin.",
  },
  {
    id: "tabs",
    tag: "ADIM 03 / 04",
    title: "Stüdyo, Taktik Kasa & Harita",
    subtitle:
      "4 ana sekmenin her biri tek bir amaca odaklanır — karmaşa yok, aradığın yer hep belli.",
    icon: Target,
    bullets: [
      {
        label: "Bugün",
        detail: "Günün sabit çalışma akışı. Uygulamayı açınca ilk durak burası.",
      },
      {
        label: "42 Gün",
        detail: "6 haftalık sprint haritası. Geçmiş günlere dön veya ileriyi gör.",
      },
      {
        label: "Stüdyo",
        detail:
          "Konu Pratiği, süreli tam ESOGÜ Deneme Sınavları ve Yanlış Otopsisi tek çatıda.",
      },
      {
        label: "Taktik & Kasa",
        detail:
          "Aranabilir sınav kısayolları, gramer özetleri, kitap ROI tablosu ve JSON yedekleme.",
      },
    ],
    tip: "Üst şeritteki Tahmini Yerleştirme Puanı (Yabancı Dil + GNO + AFAD) çözdüğün her soruyla canlı güncellenir.",
  },
  {
    id: "sync",
    tag: "ADIM 04 / 04",
    title: "Hesap & Çoklu Cihaz Senkronu",
    subtitle:
      "Telefon (APK veya tarayıcı) ile bilgisayar arasında ilerlemen otomatik ve güvenli şekilde eşitlenir.",
    icon: Cloud,
    bullets: [
      {
        label: "Herkese Ayrı Hesap",
        detail:
          "Kullanıcı adı ve şifrenle giriş yaptığında ilerlemen tamamen sana özel saklanır; kimsenin verisi birbirine karışmaz.",
      },
      {
        label: "Kayıpsız Aktarım",
        detail:
          "Önce Yerel Modda başladıysan, hesap oluştururken 'Cihazdaki mevcut ilerlemeyi aktar' seçeneğiyle tek tıkla buluta taşı.",
      },
      {
        label: "İstediğin Zaman Rehber",
        detail:
          "Bu rehbere dilediğin zaman üst çubuktaki 'Rehber' butonundan tekrar ulaşabilirsin.",
      },
    ],
    tip: "Üst çubuktaki hesap rozetinden senkron durumunu görebilir veya başka bir hesaba geçiş yapabilirsin.",
  },
];

export function OnboardingGuide({ open, onClose }: OnboardingGuideProps) {
  const [stepIdx, setStepIdx] = useState(0);

  const handleClose = React.useCallback(() => {
    setStepIdx(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowRight") {
        setStepIdx((prev) => Math.min(prev + 1, GUIDE_STEPS.length - 1));
      } else if (e.key === "ArrowLeft") {
        setStepIdx((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  if (!open) return null;

  const current = GUIDE_STEPS[stepIdx];
  const Icon = current.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === GUIDE_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-guide-title"
      data-testid="onboarding-guide-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="flex max-h-[90svh] w-full max-w-[540px] flex-col overflow-hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-3.5">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <BookOpen
              className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
              aria-hidden="true"
            />
            <span>Erasmus42 Kullanım Rehberi</span>
            <span className="text-[var(--border-strong)]">·</span>
            <span className="text-[var(--erasmus-accent)]">{current.tag}</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Rehberi kapat"
            data-testid="onboarding-close-btn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] text-[var(--erasmus-accent)]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="onboarding-guide-title"
                className="font-display text-lg font-medium text-[var(--ink-primary)] sm:text-xl"
              >
                {current.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {current.subtitle}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {current.bullets.map((item) => (
              <div
                key={item.label}
                className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2 font-mono-tech text-xs font-medium text-[var(--ink-primary)]">
                  <CalendarDays
                    className="h-3 w-3 shrink-0 text-[var(--erasmus-accent)]"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-primary)]">
            <span className="font-mono-tech text-[10px] font-medium uppercase tracking-wider text-[var(--erasmus-accent)]">
              Kısa Not ·{" "}
            </span>
            {current.tip}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-3.5">
          {/* Step Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Rehber adımları">
            {GUIDE_STEPS.map((step, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Adım ${idx + 1}: ${step.title}`}
                  onClick={() => setStepIdx(idx)}
                  className="h-2 rounded-[1px] transition-all"
                  style={{
                    width: active ? "22px" : "8px",
                    backgroundColor: active
                      ? "var(--erasmus-accent)"
                      : "var(--border-strong)",
                  }}
                />
              );
            })}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2">
            {!isFirst ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="erasmus-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 font-mono-tech text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Önceki</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[38px] items-center px-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
              >
                Geç
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() =>
                  setStepIdx((i) => Math.min(GUIDE_STEPS.length - 1, i + 1))
                }
                data-testid="onboarding-next-btn"
                className="erasmus-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
              >
                <span>Sonraki</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClose}
                data-testid="onboarding-finish-btn"
                className="erasmus-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Başlayalım</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
