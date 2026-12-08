import { describe, expect, it } from "vitest";
import {
  computeEsoguExamScore,
  computePlacementScore,
  computeScoreTelemetry,
  createInitialUserState,
  getActiveMistakes,
  getResolvedMistakes,
  getTodaySprintDay,
  gno4ToYok100,
  recordAttemptInState,
  updateDayStep,
  validateAndMergeImportedState,
} from "@/lib/erasmus/engine";
import {
  buildMockExam,
  ERASMUS_CURRICULUM,
  ERASMUS_QUESTIONS,
  ERASMUS_RESOURCES,
  ERASMUS_TACTICS,
  getQuestionsByTopicSorted,
  getTopicGroups,
} from "@/data/erasmus";

describe("ESOGÜ Erasmus+ Scoring & Placement Math", () => {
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
});

describe("Mistake Autopsy Notebook (2x Consecutive Correct Rule)", () => {
  it("keeps wrong question active until 2 consecutive correct answers, resetting on wrong", () => {
    let state = createInitialUserState();

    // 1) Wrong -> enters active queue with streak 0
    state = recordAttemptInState(state, {
      questionId: "q_test_1",
      section: "cloze_test",
      selected: "A",
      isCorrect: false,
      usedHint: false,
      sourceMode: "drill",
    });
    expect(getActiveMistakes(state)).toHaveLength(1);
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(0);

    // 2) First correct -> streak 1, still active
    state = recordAttemptInState(state, {
      questionId: "q_test_1",
      section: "cloze_test",
      selected: "B",
      isCorrect: true,
      usedHint: false,
      sourceMode: "autopsy",
    });
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(1);
    expect(state.mistakes["q_test_1"].status).toBe("active");

    // 3) Wrong again -> resets streak to 0
    state = recordAttemptInState(state, {
      questionId: "q_test_1",
      section: "cloze_test",
      selected: "C",
      isCorrect: false,
      usedHint: false,
      sourceMode: "autopsy",
    });
    expect(state.mistakes["q_test_1"].masteryStreak).toBe(0);
    expect(state.mistakes["q_test_1"].wrongCount).toBe(2);

    // 4) Two consecutive correct -> resolved!
    state = recordAttemptInState(state, {
      questionId: "q_test_1",
      section: "cloze_test",
      selected: "B",
      isCorrect: true,
      usedHint: false,
      sourceMode: "autopsy",
    });
    state = recordAttemptInState(state, {
      questionId: "q_test_1",
      section: "cloze_test",
      selected: "B",
      isCorrect: true,
      usedHint: false,
      sourceMode: "autopsy",
    });
    expect(getActiveMistakes(state)).toHaveLength(0);
    expect(getResolvedMistakes(state)).toHaveLength(1);
    expect(state.mistakes["q_test_1"].status).toBe("resolved");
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
    expect(buildMockExam("half_40", ERASMUS_QUESTIONS)).toHaveLength(40);
    expect(buildMockExam("core_53", ERASMUS_QUESTIONS)).toHaveLength(53);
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
});
