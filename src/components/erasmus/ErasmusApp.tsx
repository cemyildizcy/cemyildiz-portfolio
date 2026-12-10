"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, BookOpen, CalendarDays, Compass, Target } from "lucide-react";
import {
  buildMockExam,
  ERASMUS_BOOK_ROI,
  ERASMUS_CURRICULUM,
  ERASMUS_QUESTIONS,
  ERASMUS_RESOURCES,
  ERASMUS_TACTICS,
  MOCK_EXAM_PRESETS,
  type ErasmusQuestion,
  type ErasmusSection,
  type MockExamPresetId,
} from "@/data/erasmus";
import {
  type ChoiceKey,
  computeScoreTelemetry,
  computeStreak,
  computeWeakSections,
  createInitialUserState,
  type ErasmusSettings,
  type ErasmusUserState,
  getActiveMistakes,
  getDayProgress,
  getResolvedMistakes,
  getTodaySprintDay,
  mergeUserStates,
  type MockExamRecord,
  recordAttemptInState,
  reviewVocabCardInState,
  type StepKey,
  type StudyMode,
  type SyncMode,
  toggleDayResourceTick,
  updateDayStep,
  validateAndMergeImportedState,
  type VocabRating,
} from "@/lib/erasmus/engine";
import { ERASMUS_VOCAB_DECK } from "@/lib/erasmus/vocab-deck";
import {
  checkAuthStatus,
  loadLocalState,
  loginVpsPin,
  logoutVps,
  pullVpsState,
  pushVpsState,
  saveLocalState,
  setupVpsPin,
} from "@/lib/erasmus/sync-client";
import { TopBar } from "@/components/erasmus/TopBar";
import { PlacementTelemetryStrip } from "@/components/erasmus/PlacementTelemetryStrip";
import { PinGate } from "@/components/erasmus/PinGate";
import { TodayFocusView } from "@/components/erasmus/TodayFocusView";
import { SprintMapView } from "@/components/erasmus/SprintMapView";
import { QuestionStudioView } from "@/components/erasmus/QuestionStudioView";
import { TacticsVaultView } from "@/components/erasmus/TacticsVaultView";

type TabId = "today" | "map" | "studio" | "vault";

export function ErasmusApp() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<ErasmusUserState>(() => createInitialUserState());

  // Sync & auth state
  const [syncMode, setSyncMode] = useState<SyncMode>("local");
  const [vpsAvailable, setVpsAvailable] = useState(false);
  const [vpsInitialized, setVpsInitialized] = useState(false);
  const [vpsAuthenticated, setVpsAuthenticated] = useState(false);
  const [vpsLockedUntil, setVpsLockedUntil] = useState<number | null>(null);
  const [showPinGate, setShowPinGate] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Navigation & cross-tab intents
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const todayMeta = useMemo(
    () => getTodaySprintDay(state.settings.sprintStartDate),
    [state.settings.sprintStartDate],
  );
  const [selectedDay, setSelectedDay] = useState<number>(() => todayMeta.currentDay);
  const [studioLaunchKey, setStudioLaunchKey] = useState(0);
  const [pendingSectionDrill, setPendingSectionDrill] = useState<ErasmusSection | null>(null);
  const [pendingMockPreset, setPendingMockPreset] = useState<MockExamPresetId | null>(null);
  const [isMockActive, setIsMockActive] = useState(false);
  const [pendingTabSwitch, setPendingTabSwitch] = useState<TabId | null>(null);

  const pushTimerRef = useRef<number | null>(null);
  const stateRef = useRef<ErasmusUserState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Lookup maps (memoized once)
  const questionsById = useMemo(
    () => new Map<string, ErasmusQuestion>(ERASMUS_QUESTIONS.map((q) => [q.id, q])),
    [],
  );
  const tacticsById = useMemo(
    () => new Map(ERASMUS_TACTICS.map((t) => [t.id, t])),
    [],
  );

  // Initial load: local state + VPS auth probe
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const local = loadLocalState();
      if (!cancelled) {
        setState(local);
        stateRef.current = local;
        setSelectedDay(getTodaySprintDay(local.settings.sprintStartDate).currentDay);
        setHydrated(true);
      }

      const auth = await checkAuthStatus();
      if (cancelled) return;

      if (auth.mode === "vps") {
        setVpsAvailable(true);
        setVpsInitialized(auth.initialized);
        setVpsLockedUntil(auth.lockedUntil);
        if (auth.authenticated) {
          setSyncMode("vps");
          setVpsAuthenticated(true);
          const remote = await pullVpsState();
          if (!cancelled && remote) {
            const merged = mergeUserStates(local, remote);
            setState(merged);
            stateRef.current = merged;
            saveLocalState(merged);
            void pushVpsState(merged);
          }
        } else {
          // Allow user to unlock VPS or continue immediately in local mode
          setSyncMode("local");
          setVpsAuthenticated(false);
        }
      } else {
        setVpsAvailable(false);
        setSyncMode("local");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage immediately + debounced VPS push when authenticated
  const commitState = useCallback(
    (updater: (prev: ErasmusUserState) => ErasmusUserState) => {
      setState((prev) => {
        const next = updater(prev);
        saveLocalState(next);

        if (syncMode === "vps" && vpsAuthenticated) {
          if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
          setIsSyncing(true);
          pushTimerRef.current = window.setTimeout(() => {
            void pushVpsState(next).finally(() => {
              setIsSyncing(false);
            });
          }, 500);
        }

        return next;
      });
    },
    [syncMode, vpsAuthenticated],
  );

  useEffect(() => {
    return () => {
      if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    };
  }, []);

  // Derived telemetry
  const telemetry = useMemo(() => computeScoreTelemetry(state), [state]);
  const streakDays = useMemo(
    () => computeStreak(state, todayMeta.currentDay),
    [state, todayMeta.currentDay],
  );
  const activeMistakes = useMemo(() => getActiveMistakes(state), [state]);
  const resolvedMistakes = useMemo(() => getResolvedMistakes(state), [state]);
  const weakSections = useMemo(
    () => computeWeakSections(state.attempts, 3),
    [state.attempts],
  );

  const currentDayPlan =
    ERASMUS_CURRICULUM.find((d) => d.day === selectedDay) ?? ERASMUS_CURRICULUM[0];
  const nextDayPlan =
    ERASMUS_CURRICULUM.find((d) => d.day === selectedDay + 1) ?? null;
  const currentDayProgress = getDayProgress(
    state,
    currentDayPlan.day,
    currentDayPlan.isFinalMaintenance ? "final_maintenance" : "full",
  );

  // Handlers
  const handleUpdateSettings = useCallback(
    (patch: Partial<ErasmusSettings>) => {
      commitState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        settings: { ...prev.settings, ...patch },
      }));
      if (patch.sprintStartDate) {
        setSelectedDay(getTodaySprintDay(patch.sprintStartDate).currentDay);
      }
    },
    [commitState],
  );

  const handleToggleResourceTick = useCallback(
    (resourceId: string) => {
      commitState((prev) =>
        toggleDayResourceTick(
          prev,
          currentDayPlan.day,
          resourceId,
          currentDayPlan.isFinalMaintenance ? "final_maintenance" : "full",
        ),
      );
    },
    [commitState, currentDayPlan.day, currentDayPlan.isFinalMaintenance],
  );

  const handleCompleteStep = useCallback(
    (step: StepKey, mode: StudyMode) => {
      commitState((prev) => updateDayStep(prev, currentDayPlan.day, step, true, mode));
    },
    [commitState, currentDayPlan.day],
  );

  const handleRecordAttempt = useCallback(
    (
      q: ErasmusQuestion,
      selected: ChoiceKey,
      usedHint: boolean,
      sourceMode: "warmup" | "drill" | "studio" | "autopsy" | "mock_40" | "mock_53" | "mock_80",
    ) => {
      commitState((prev) =>
        recordAttemptInState(prev, {
          questionId: q.id,
          section: q.section,
          selected,
          isCorrect: selected === q.answer,
          usedHint,
          sourceMode,
          day: sourceMode === "warmup" || sourceMode === "drill" ? currentDayPlan.day : undefined,
        }),
      );
    },
    [commitState, currentDayPlan.day],
  );

  const handleCompleteMockExam = useCallback(
    (
      record: MockExamRecord,
      wrongQuestions: { q: ErasmusQuestion; selected: ChoiceKey | null }[],
    ) => {
      commitState((prev) => {
        let next: ErasmusUserState = {
          ...prev,
          updatedAt: record.completedAt,
          mockExams: [...prev.mockExams, record],
        };
        const sourceMode =
          record.totalQuestions === 40
            ? "mock_40"
            : record.totalQuestions === 53
              ? "mock_53"
              : "mock_80";
        for (const item of wrongQuestions) {
          next = recordAttemptInState(
            next,
            {
              questionId: item.q.id,
              section: item.q.section,
              selected: item.selected,
              isCorrect: false,
              usedHint: false,
              sourceMode,
            },
            record.completedAt,
          );
        }
        return next;
      });
    },
    [commitState],
  );

  const handleRateVocabCard = useCallback(
    (cardId: string, rating: VocabRating) => {
      commitState((prev) => reviewVocabCardInState(prev, cardId, rating));
    },
    [commitState],
  );

  const handleToggleBookTick = useCallback(
    (rowId: string) => {
      commitState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        bookTicks: { ...prev.bookTicks, [rowId]: !prev.bookTicks[rowId] },
      }));
    },
    [commitState],
  );

  const handleExportJson = useCallback(() => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `esogu-erasmus-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const handleImportJson = useCallback(
    (rawText: string, mode: "merge" | "replace"): string | null => {
      try {
        const parsed = JSON.parse(rawText);
        const unwrapped =
          parsed && typeof parsed === "object" && "state" in parsed && parsed.state
            ? parsed.state
            : parsed;
        const merged = validateAndMergeImportedState(state, unwrapped, mode);
        if (!merged) return "Geçersiz yedek dosyası formatı.";
        commitState(() => merged);
        return null;
      } catch {
        return "JSON ayrıştırılamadı.";
      }
    },
    [commitState, state],
  );

  const handleVpsSetup = async (pin: string) => {
    await setupVpsPin(pin);
    setVpsInitialized(true);
    setVpsAuthenticated(true);
    setSyncMode("vps");
    setShowPinGate(false);
    await pushVpsState(stateRef.current);
  };

  const handleVpsLogin = async (pin: string) => {
    await loginVpsPin(pin);
    setVpsAuthenticated(true);
    setSyncMode("vps");
    setShowPinGate(false);
    const remote = await pullVpsState();
    const local = stateRef.current;
    if (remote) {
      // Lossless smart merge: local progress is never overwritten by remote
      const merged = mergeUserStates(local, remote);
      setState(merged);
      stateRef.current = merged;
      saveLocalState(merged);
      await pushVpsState(merged);
    } else {
      await pushVpsState(local);
    }
  };

  const handleLock = async () => {
    await logoutVps();
    setVpsAuthenticated(false);
    setSyncMode("local");
    setShowPinGate(true);
  };

  const handleSyncBadgeClick = () => {
    if (vpsAvailable && !vpsAuthenticated) {
      setShowPinGate(true);
      return;
    }
    if (syncMode === "local") {
      requestTabChange("vault");
    }
  };

  const requestTabChange = (nextTab: TabId) => {
    if (nextTab === activeTab) return;
    if (isMockActive && activeTab === "studio") {
      setPendingTabSwitch(nextTab);
      return;
    }
    setPendingTabSwitch(null);
    setActiveTab(nextTab);
  };

  const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "today", label: `Bugün (G${selectedDay})`, icon: Compass },
    { id: "map", label: "42 Gün", icon: CalendarDays },
    { id: "studio", label: isMockActive ? "Stüdyo ●" : "Stüdyo", icon: Target },
    { id: "vault", label: "Taktik & Kasa", icon: BookOpen },
  ];

  if (!hydrated) {
    return (
      <div className="min-h-[100svh] bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <div className="mx-auto max-w-[920px] px-4 py-12 font-mono-tech text-xs text-[var(--ink-muted)]">
          ESOGÜ 42 Gün Sprint yükleniyor...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-[var(--bg-canvas)] pb-20 text-[var(--ink-primary)] sm:pb-10">
      <TopBar
        syncMode={syncMode}
        authenticated={vpsAuthenticated}
        vpsAvailable={vpsAvailable}
        vpsInitialized={vpsInitialized}
        isSyncing={isSyncing}
        daysUntilExam={todayMeta.daysUntilExam}
        streakDays={streakDays}
        onSyncBadgeClick={handleSyncBadgeClick}
        onLockClick={handleLock}
      />

      {showPinGate ? (
        <PinGate
          initialized={vpsInitialized}
          initialLockedUntil={vpsLockedUntil}
          onSetup={handleVpsSetup}
          onLogin={handleVpsLogin}
          onContinueLocal={() => setShowPinGate(false)}
        />
      ) : (
        <>
          <PlacementTelemetryStrip
            telemetry={telemetry}
            settings={state.settings}
            onUpdateSettings={handleUpdateSettings}
          />

          {/* Masaüstü 4-Sekme Şeridi */}
          <nav
            aria-label="Ana uygulama sekmeleri"
            className="hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] sm:block"
          >
            <div className="mx-auto flex max-w-[920px] gap-1 px-6">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => requestTabChange(tab.id)}
                    data-testid={`desktop-tab-${tab.id}`}
                    className="inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 font-mono-tech text-xs font-medium transition-colors"
                    style={{
                      borderBottomColor: active
                        ? "var(--erasmus-accent)"
                        : "transparent",
                      color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Ana İçerik */}
          <main className="mx-auto max-w-[920px] px-4 py-5 sm:px-6">
            {/* Aktif Deneme Sırasında Sekme Değiştirme Onayı */}
            {pendingTabSwitch && isMockActive && (
              <div
                role="alert"
                data-testid="tab-switch-mock-warning"
                className="erasmus-autopsy-enter mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] p-3.5 text-xs text-[var(--ink-primary)]"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--erasmus-warn)]" aria-hidden="true" />
                  <span>
                    <strong>Aktif süreli deneme devam ediyor!</strong> Sekme değiştirsen bile denemen arka planda korunur (sayaç akmaya devam eder). Geçmek istiyor musun?
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingTabSwitch(null)}
                    className="erasmus-btn-secondary px-3 py-1.5 font-mono-tech text-xs"
                  >
                    Denemede Kal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = pendingTabSwitch;
                      setPendingTabSwitch(null);
                      setActiveTab(target);
                    }}
                    data-testid="confirm-tab-switch-btn"
                    className="erasmus-btn-primary px-3 py-1.5 font-mono-tech text-xs"
                  >
                    Sekmeye Geç
                  </button>
                </div>
              </div>
            )}

            {activeTab === "today" && (
              <TodayFocusView
                key={currentDayPlan.day}
                dayPlan={currentDayPlan}
                nextDayPlan={nextDayPlan}
                dayProgress={currentDayProgress}
                questionsById={questionsById}
                tacticsById={tacticsById}
                vocabDeck={ERASMUS_VOCAB_DECK}
                vocabProgress={state.vocabProgress}
                weakSections={weakSections}
                isTodayFinalsWindow={
                  todayMeta.isFinalsWindow && selectedDay === todayMeta.currentDay
                }
                onToggleResourceTick={handleToggleResourceTick}
                onCompleteStep={handleCompleteStep}
                onRecordAttempt={handleRecordAttempt}
                onRateVocabCard={handleRateVocabCard}
                onPracticeWeakSection={(sec) => {
                  setPendingMockPreset(null);
                  setPendingSectionDrill(sec);
                  setStudioLaunchKey((k) => k + 1);
                  setActiveTab("studio");
                }}
                onLaunchMockFromDay={(presetId) => {
                  setPendingSectionDrill(null);
                  setPendingMockPreset(presetId);
                  setStudioLaunchKey((k) => k + 1);
                  setActiveTab("studio");
                }}
                onSelectDay={(d) => setSelectedDay(d)}
              />
            )}

            {activeTab === "map" && (
              <SprintMapView
                days={ERASMUS_CURRICULUM}
                dayProgressMap={state.dayProgress}
                todayDayNumber={todayMeta.currentDay}
                selectedDayNumber={selectedDay}
                onOpenDayInToday={(dayNum) => {
                  setSelectedDay(dayNum);
                  setActiveTab("today");
                }}
              />
            )}

            {/* Stüdyo bileşeni aktif deneme kaybolmasın diye mounted tutulur */}
            <div className={activeTab === "studio" ? "" : "hidden"}>
              <QuestionStudioView
                key={studioLaunchKey}
                questions={ERASMUS_QUESTIONS}
                questionsById={questionsById}
                mockPresets={MOCK_EXAM_PRESETS}
                buildMockQuestions={(presetId) => buildMockExam(presetId, ERASMUS_QUESTIONS)}
                activeMistakes={activeMistakes}
                resolvedMistakeCount={resolvedMistakes.length}
                weakSections={weakSections}
                vocabDeck={ERASMUS_VOCAB_DECK}
                vocabProgress={state.vocabProgress}
                currentDay={selectedDay}
                mockHistory={state.mockExams}
                settings={state.settings}
                initialSectionDrill={pendingSectionDrill}
                initialMockPreset={pendingMockPreset}
                onRecordAttempt={handleRecordAttempt}
                onCompleteMockExam={handleCompleteMockExam}
                onRateVocabCard={handleRateVocabCard}
                onMockActiveChange={setIsMockActive}
              />
            </div>

            {activeTab === "vault" && (
              <TacticsVaultView
                tactics={ERASMUS_TACTICS}
                bookRoi={ERASMUS_BOOK_ROI}
                resources={ERASMUS_RESOURCES}
                state={state}
                syncMode={syncMode}
                vpsAvailable={vpsAvailable}
                onPracticeSection={(sec) => {
                  setPendingMockPreset(null);
                  setPendingSectionDrill(sec);
                  setStudioLaunchKey((k) => k + 1);
                  setActiveTab("studio");
                }}
                onToggleBookTick={handleToggleBookTick}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
                onOpenPinGate={() => setShowPinGate(true)}
              />
            )}
          </main>

          {/* Mobil Sabit Alt 4-Sekme Navigasyonu */}
          <nav
            aria-label="Mobil alt navigasyon"
            className="erasmus-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] sm:hidden"
          >
            <div className="grid grid-cols-4">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => requestTabChange(tab.id)}
                    data-testid={`mobile-tab-${tab.id}`}
                    className="flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 px-1 font-mono-tech text-[10px] font-medium"
                    style={{
                      borderTopColor: active ? "var(--erasmus-accent)" : "transparent",
                      color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
