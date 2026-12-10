import { describe, expect, it } from "vitest";
import {
  AUTOPSY_LOCK_MS,
  computeEsoguExamScore,
  computePlacementScore,
  computeScoreTelemetry,
  computeWeakSections,
  createInitialUserState,
  DEFAULT_SETTINGS,
  getActiveMistakes,
  getCefrBand,
  getDailyVocabCards,
  getDueMistakes,
  getLocalTodayIso,
  getLockedMistakes,
  getResolvedMistakes,
  getTodaySprintDay,
  gno4ToYok100,
  mergeUserStates,
  recordAttemptInState,
  reviewVocabCardInState,
  toggleDayResourceTick,
  updateDayStep,
  validateAndMergeImportedState,
  type VocabCard,
} from "@/lib/erasmus/engine";
import { ERASMUS_VOCAB_DECK } from "@/lib/erasmus/vocab-deck";
import {
  buildMockExam,
  ERASMUS_CURRICULUM,
  ERASMUS_QUESTIONS,
  ERASMUS_RESOURCES,
  ERASMUS_TACTICS,
  getCefrBand as getIndexCefrBand,
  getQuestionsByTopicSorted,
  getTopicGroups,
} from "@/data/erasmus";

describe("ESOGÜ Erasmus+ Scoring, CEFR Threshold & Placement Math", () => {
  it("converts GNO 2.50 to exact 65.00 YÖK and computes AFAD +10 placement scores", () => {
    expect(gno4ToYok100(2.5)).toBe(65);
    expect(gno4ToYok100(4.0)).toBe(100);

    // Base = 0.5 * 65 + 10 = 42.50
    expect(computePlacementScore(46, 2.5, true)).toBe(65.5);
    expect(computePlacementScore(55, 2.5, true)).toBe(70);
    expect(computePlacementScore(65, 2.5, true)).toBe(75);
    expect(computePlacementScore(70, 2.5, true)).toBe(77.5);
    expect(computePlacementScore(75, 2.5, true)).toBe(80);
    expect(computePlacementScore(65, 2.5, false)).toBe(65);
  });

  it("computes ESOGÜ round_half_up exam scores accurately for 80 and 40 question exams", () => {
    expect(computeEsoguExamScore(37, 80)).toBe(46); // 37 * 1.25 = 46.25 -> 46
    expect(computeEsoguExamScore(52, 80)).toBe(65); // 52 * 1.25 = 65
    expect(computeEsoguExamScore(26, 40)).toBe(65); // half mock projection
  });

  it("keeps CEFR B1 threshold locked at official ESOGÜ 46p and 100% consistent with data index", () => {
    for (const score of [0, 30, 31, 45, 46, 60, 61, 75, 76, 95, 96, 100]) {
      expect(getCefrBand(score)).toBe(getIndexCefrBand(score));
    }
    expect(getCefrBand(45)).toBe("A2");
    expect(getCefrBand(46)).toBe("B1");
    expect(getCefrBand(61)).toBe("B2");
    expect(getCefrBand(76)).toBe("C1");
    expect(getCefrBand(96)).toBe("C2");
  });

  it("defaults sprintStartDate to local today YYYY-MM-DD", () => {
    const today = getLocalTodayIso();
    expect(DEFAULT_SETTINGS.sprintStartDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(createInitialUserState().settings.sprintStartDate).toBe(today);
  });
});

describe("Mistake Autopsy Notebook (Time-Gated 24h SRS Rule)", () => {
  it("locks 1st correct for 24h, blocks 10-second bypass, and resolves after 24h", () => {
    const t0 = "2026-12-10T10:00:00.000Z";
    const t1 = "2026-12-10T10:01:00.000Z";
    const t1Plus10s = "2026-12-10T10:01:10.000Z";
    const t2Wrong = "2026-12-10T10:02:00.000Z";
    const t3FirstOk = "2026-12-10T10:05:00.000Z";
    const t4After24h = new Date(Date.parse(t3FirstOk) + AUTOPSY_LOCK_MS + 1000).toISOString();

    let state = createInitialUserState();

    // 1) Wrong -> enters active & due queue with streak 0
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "A",
        isCorrect: false,
        usedHint: false,
        sourceMode: "drill",
      },
      t0,
    );
    expect(getActiveMistakes(state)).toHaveLength(1);
    expect(getDueMistakes(state, t0)).toHaveLength(1);
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(0);

    // 2) First correct -> streak 1, active, locked for 24h
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "B",
        isCorrect: true,
        usedHint: false,
        sourceMode: "autopsy",
      },
      t1,
    );
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(1);
    expect(state.mistakes["q_test_1"].status).toBe("active");
    expect(getDueMistakes(state, t1Plus10s)).toHaveLength(0);
    expect(getLockedMistakes(state, t1Plus10s)).toHaveLength(1);

    // 2b) Solving again 10 seconds later MUST NOT bypass the 24h lock!
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "B",
        isCorrect: true,
        usedHint: false,
        sourceMode: "autopsy",
      },
      t1Plus10s,
    );
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(1);
    expect(state.mistakes["q_test_1"].status).toBe("active");

    // 3) Wrong again -> resets streak to 0 and becomes immediately due
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "C",
        isCorrect: false,
        usedHint: false,
        sourceMode: "autopsy",
      },
      t2Wrong,
    );
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(0);
    expect(state.mistakes["q_test_1"].wrongCount).toBe(2);
    expect(getDueMistakes(state, t2Wrong)).toHaveLength(1);

    // 4) 1st correct, then 2nd correct after >= 24h -> resolved!
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "B",
        isCorrect: true,
        usedHint: false,
        sourceMode: "autopsy",
      },
      t3FirstOk,
    );
    state = recordAttemptInState(
      state,
      {
        questionId: "q_test_1",
        section: "cloze_test",
        selected: "B",
        isCorrect: true,
        usedHint: false,
        sourceMode: "autopsy",
      },
      t4After24h,
    );
    expect(getActiveMistakes(state)).toHaveLength(0);
    expect(getResolvedMistakes(state)).toHaveLength(1);
    expect(state.mistakes["q_test_1"].status).toBe("resolved");
  });

  it("adds blank mock exam questions (selected: null) into the Mistake Autopsy Notebook", () => {
    let state = createInitialUserState();
    state = recordAttemptInState(state, {
      questionId: "q_blank_1",
      section: "reading_comprehension",
      selected: null,
      isCorrect: false,
      usedHint: false,
      sourceMode: "mock_80",
    });
    expect(getActiveMistakes(state)).toHaveLength(1);
    expect(state.mistakes["q_blank_1"].questionId).toBe("q_blank_1");
  });
});

describe("Weak Section Radar, Vocab SRS & Lossless Cloud Merge", () => {
  it("ranks the 3 weakest sections by lowest accuracy percentage", () => {
    let state = createInitialUserState();
    const samples: Array<[string, boolean]> = [
      ["cloze_test", true],
      ["cloze_test", true],
      ["reading_comprehension", false],
      ["reading_comprehension", false],
      ["situation", true],
      ["situation", false],
      ["dialogue_completion", false],
      ["dialogue_completion", true],
      ["dialogue_completion", true],
    ];
    samples.forEach(([section, isCorrect], idx) => {
      state = recordAttemptInState(state, {
        questionId: `q_${idx}`,
        section,
        selected: "A",
        isCorrect,
        usedHint: false,
        sourceMode: "studio",
      });
    });

    const weak = computeWeakSections(state.attempts, 3);
    expect(weak).toHaveLength(3);
    expect(weak[0].section).toBe("reading_comprehension");
    expect(weak[0].accuracyPct).toBe(0);
    expect(weak[1].section).toBe("situation");
    expect(weak[1].accuracyPct).toBe(50);
    expect(weak[2].section).toBe("dialogue_completion");
    expect(weak[2].accuracyPct).toBe(67);
  });

  it("schedules vocab flashcards with 10m / 1d / 3d -> 7d SRS intervals", () => {
    const t0 = "2026-12-10T10:00:00.000Z";
    let state = createInitialUserState();

    state = reviewVocabCardInState(state, "v1", "again", t0);
    expect(state.vocabProgress["v1"].intervalMinutes).toBe(10);
    expect(state.vocabProgress["v1"].lapses).toBe(1);

    state = reviewVocabCardInState(state, "v1", "hard", t0);
    expect(state.vocabProgress["v1"].intervalMinutes).toBe(1440);

    state = reviewVocabCardInState(state, "v1", "good", t0);
    expect(state.vocabProgress["v1"].intervalMinutes).toBe(4320);

    state = reviewVocabCardInState(state, "v1", "good", t0);
    expect(state.vocabProgress["v1"].intervalMinutes).toBe(10080);

    const miniDeck: VocabCard[] = [
      {
        id: "v1",
        term: "however",
        tr: "ancak",
        category: "Bağlaç",
        level: "A2",
        day: 1,
        examTip: "Zıtlık",
        exampleEn: "However, it rained.",
        exampleTr: "Ancak yağmur yağdı.",
      },
      {
        id: "v2",
        term: "although",
        tr: "rağmen",
        category: "Bağlaç",
        level: "A2",
        day: 1,
        examTip: "Cümle alır",
        exampleEn: "Although it rained, we went.",
        exampleTr: "Yağmura rağmen gittik.",
      },
    ];
    const daily = getDailyVocabCards(miniDeck, state.vocabProgress, 1, 5, t0);
    expect(daily.map((c) => c.id)).toContain("v2");
  });

  it("losslessly merges local and remote user states on VPS login", () => {
    let local = createInitialUserState();
    local = updateDayStep(local, 1, "warmup", true, "full", "2026-12-10T08:00:00.000Z");
    local = recordAttemptInState(
      local,
      {
        questionId: "q_local",
        section: "cloze_test",
        selected: "A",
        isCorrect: false,
        usedHint: false,
        sourceMode: "drill",
      },
      "2026-12-10T08:05:00.000Z",
    );
    local = reviewVocabCardInState(local, "v_local", "good", "2026-12-10T08:10:00.000Z");

    let remote = createInitialUserState();
    remote = updateDayStep(remote, 1, "study", true, "full", "2026-12-10T09:00:00.000Z");
    remote = updateDayStep(remote, 2, "warmup", true, "full", "2026-12-10T09:05:00.000Z");
    remote = recordAttemptInState(
      remote,
      {
        questionId: "q_remote",
        section: "reading_comprehension",
        selected: "B",
        isCorrect: false,
        usedHint: false,
        sourceMode: "studio",
      },
      "2026-12-10T09:10:00.000Z",
    );
    remote = reviewVocabCardInState(remote, "v_remote", "hard", "2026-12-10T09:15:00.000Z");

    const merged = mergeUserStates(local, remote);
    expect(merged.dayProgress[1].steps.warmup).toBe(true);
    expect(merged.dayProgress[1].steps.study).toBe(true);
    expect(merged.dayProgress[2].steps.warmup).toBe(true);
    expect(merged.mistakes["q_local"]).toBeDefined();
    expect(merged.mistakes["q_remote"]).toBeDefined();
    expect(merged.vocabProgress["v_local"]).toBeDefined();
    expect(merged.vocabProgress["v_remote"]).toBeDefined();
    expect(merged.attempts.length).toBe(2);
  });
});

describe("Sprint Day Progress, 10-Min Rescue Mode & Finals Window", () => {
  it("marks day complete in 10-min rescue mode without requiring study step", () => {
    let state = createInitialUserState();
    state = updateDayStep(state, 1, "warmup", true, "rescue");
    state = updateDayStep(state, 1, "tactic", true, "rescue");
    expect(state.dayProgress[1].completedAt).toBeNull();
    state = updateDayStep(state, 1, "drill", true, "rescue");
    expect(state.dayProgress[1].completedAt).not.toBeNull();
    expect(state.dayProgress[1].mode).toBe("rescue");
  });

  it("detects finals maintenance window (4-14 Jan 2027) automatically", () => {
    const inside = getTodaySprintDay("2026-12-08", new Date("2027-01-08T10:00:00Z"));
    expect(inside.isFinalsWindow).toBe(true);
    expect(inside.currentDay).toBe(32);

    const outside = getTodaySprintDay("2026-12-08", new Date("2026-12-15T10:00:00Z"));
    expect(outside.isFinalsWindow).toBe(false);
    expect(outside.currentDay).toBe(8);
  });

  it("merges and replaces imported JSON backups safely", () => {
    const base = updateDayStep(createInitialUserState(), 1, "warmup", true, "full");
    const incoming = updateDayStep(createInitialUserState(), 2, "warmup", true, "full");

    const merged = validateAndMergeImportedState(base, incoming, "merge");
    expect(merged).not.toBeNull();
    expect(merged!.dayProgress[1]).toBeDefined();
    expect(merged!.dayProgress[2]).toBeDefined();

    const replaced = validateAndMergeImportedState(base, incoming, "replace");
    expect(replaced!.dayProgress[1]).toBeUndefined();
    expect(replaced!.dayProgress[2]).toBeDefined();

    const telemetry = computeScoreTelemetry(base);
    expect(telemetry.estimatedLangScore).toBe(36);
    expect(telemetry.placementScore).toBe(60.5); // 0.5*36 + 0.5*65 + 10
  });
});

describe("ESOGÜ Production Data Integrity (4-Choice Only, 42 Days)", () => {
  it("verifies 42 days, 4-choice only questions, tactics, resources, and mock builders", () => {
    expect(ERASMUS_CURRICULUM).toHaveLength(42);
    expect(ERASMUS_QUESTIONS.length).toBeGreaterThanOrEqual(340);
    expect(ERASMUS_TACTICS.length).toBeGreaterThanOrEqual(9);
    expect(ERASMUS_RESOURCES.length).toBeGreaterThanOrEqual(11);

    for (const q of ERASMUS_QUESTIONS) {
      expect(Object.keys(q.options).sort()).toEqual(["A", "B", "C", "D"]);
      expect(["A", "B", "C", "D"]).toContain(q.answer);
    }

    expect(buildMockExam("esogu_2024", ERASMUS_QUESTIONS)).toHaveLength(80);
    expect(buildMockExam("esogu_2017", ERASMUS_QUESTIONS)).toHaveLength(70);
    expect(buildMockExam("half_40", ERASMUS_QUESTIONS)).toHaveLength(40);
    expect(buildMockExam("core_53", ERASMUS_QUESTIONS)).toHaveLength(53);

    // Zero esogu_2024 spoilers in days 1-38
    const byId = new Map(ERASMUS_QUESTIONS.map((q) => [q.id, q]));
    for (const day of ERASMUS_CURRICULUM.filter((d) => d.day <= 38)) {
      const allIds = [
        ...day.warmupQuestionIds,
        ...day.drillQuestionIds,
        ...day.rescuePackage.questionIds,
      ];
      for (const id of allIds) {
        expect(byId.get(id)?.source_tag).not.toBe("esogu_2024");
      }
    }
  });

  it("sorts every topic group and topic query strictly from easy (1) to exam peak (4)", () => {
    const groups = getTopicGroups(ERASMUS_QUESTIONS);
    expect(groups.length).toBeGreaterThanOrEqual(20);

    for (const q of ERASMUS_QUESTIONS) {
      expect(q.topic.trim().length).toBeGreaterThan(0);
      expect(q.topicLabelTr.trim().length).toBeGreaterThan(0);
      expect([1, 2, 3, 4]).toContain(q.difficulty);
      expect(typeof q.isOfficialPast).toBe("boolean");
    }

    for (const group of groups) {
      expect(group.questions.length).toBe(group.totalCount);
      const sorted = getQuestionsByTopicSorted(group.slug, ERASMUS_QUESTIONS);
      expect(sorted.map((q) => q.id)).toEqual(group.questions.map((q) => q.id));

      for (let i = 1; i < sorted.length; i += 1) {
        expect(sorted[i].difficulty).toBeGreaterThanOrEqual(sorted[i - 1].difficulty);
      }

      const sumByDiff =
        group.difficultyCounts[1] +
        group.difficultyCounts[2] +
        group.difficultyCounts[3] +
        group.difficultyCounts[4];
      expect(sumByDiff).toBe(group.totalCount);
    }
  });

  it("ensures all 42 curriculum days have topicFocusTr and strictly ascending difficulty ladders", () => {
    const byId = new Map(ERASMUS_QUESTIONS.map((q) => [q.id, q]));

    for (const day of ERASMUS_CURRICULUM) {
      expect(day.topicFocusTr.trim().length).toBeGreaterThan(0);
      expect(day.topicSlugs.length).toBeGreaterThan(0);

      for (const list of [
        day.warmupQuestionIds,
        day.drillQuestionIds,
        day.rescuePackage.questionIds,
      ]) {
        expect(list.length).toBeGreaterThan(0);
        for (let i = 0; i < list.length; i += 1) {
          const curr = byId.get(list[i]);
          expect(curr).toBeDefined();
          if (i > 0) {
            const prev = byId.get(list[i - 1])!;
            expect(curr!.difficulty).toBeGreaterThanOrEqual(prev.difficulty);
          }
        }
      }
    }
  });

  it("verifies vocab-deck.json has 200+ clean SRS flashcards with required fields", () => {
    expect(ERASMUS_VOCAB_DECK.length).toBeGreaterThanOrEqual(200);
    const ids = new Set<string>();
    for (const card of ERASMUS_VOCAB_DECK) {
      expect(card.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);
      expect(card.term.trim().length).toBeGreaterThan(0);
      expect(card.tr.trim().length).toBeGreaterThan(0);
      expect(card.category.trim().length).toBeGreaterThan(0);
      expect(card.level.trim().length).toBeGreaterThan(0);
      expect(card.day).toBeGreaterThanOrEqual(1);
      expect(card.day).toBeLessThanOrEqual(42);
      expect(card.examTip.trim().length).toBeGreaterThan(0);
      expect(card.exampleEn.trim().length).toBeGreaterThan(0);
      expect(card.exampleTr.trim().length).toBeGreaterThan(0);
    }
  });

  it("verifies 42/42 passive immersion videos: unique IDs, zero lesson collisions, valid URL/duration/CEFR", () => {
    const ytWatchRegex = /^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/;
    const extractVideoId = (url: string): string | null => {
      const m1 = url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
      if (m1) return m1[1];
      const m2 = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
      return m2 ? m2[1] : null;
    };

    const lessonVideoIds = new Set<string>();
    for (const day of ERASMUS_CURRICULUM) {
      for (const video of day.videos) {
        const vid = extractVideoId(video.url);
        if (vid) lessonVideoIds.add(vid);
      }
    }

    const phaseAllowedCefr: Record<number, Set<string>> = {
      1: new Set(["A1"]),
      2: new Set(["A2"]),
      3: new Set(["B1"]),
      4: new Set(["B1", "B1+", "B2"]),
      5: new Set(["B1", "B1+", "B2"]),
      6: new Set(["B1", "B1+", "B2"]),
    };
    const validContexts = new Set(["sleep", "commute", "anytime"]);

    const seenItemIds = new Set<string>();
    const seenVideoIds = new Set<string>();

    for (const day of ERASMUS_CURRICULUM) {
      const items = day.immersionVideos ?? [];
      expect(items.length).toBeGreaterThanOrEqual(1);

      for (const item of items) {
        expect(item.id.trim().length).toBeGreaterThan(0);
        expect(seenItemIds.has(item.id)).toBe(false);
        seenItemIds.add(item.id);

        expect(item.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(seenVideoIds.has(item.videoId)).toBe(false);
        expect(lessonVideoIds.has(item.videoId)).toBe(false);
        seenVideoIds.add(item.videoId);

        const match = item.url.match(ytWatchRegex);
        expect(match).not.toBeNull();
        expect(match?.[1]).toBe(item.videoId);

        expect(item.durationMin).toBeGreaterThan(0);
        expect(validContexts.has(item.context)).toBe(true);
        expect(phaseAllowedCefr[day.phase].has(item.cefrLevel)).toBe(true);
        expect(item.title.trim().length).toBeGreaterThan(0);
        expect(item.channel.trim().length).toBeGreaterThan(0);
        expect(item.format.trim().length).toBeGreaterThan(0);
        expect(item.whyTodayTr.trim().length).toBeGreaterThan(0);
        expect(item.listenTipTr.trim().length).toBeGreaterThan(0);
        expect("verifiedTranscriptNote" in item).toBe(false);
      }
    }

    expect(seenVideoIds.size).toBeGreaterThanOrEqual(42);
  });

  it("tracks immersion:<id> ticks via resourceTicks and merges losslessly without breaking day steps", () => {
    const day1ImmersionId = ERASMUS_CURRICULUM[0].immersionVideos![0].id;
    const resourceKey = `immersion:${day1ImmersionId}`;

    let local = createInitialUserState();
    local = updateDayStep(local, 1, "warmup", true, "full", "2026-12-10T08:00:00.000Z");

    let remote = createInitialUserState();
    remote = toggleDayResourceTick(remote, 1, resourceKey, "full", "2026-12-10T09:00:00.000Z");

    expect(remote.dayProgress[1].resourceTicks[resourceKey]).toBe(true);
    expect(remote.dayProgress[1].completedAt).toBeNull();

    const merged = mergeUserStates(local, remote);
    expect(merged.dayProgress[1].steps.warmup).toBe(true);
    expect(merged.dayProgress[1].resourceTicks[resourceKey]).toBe(true);
  });
});
