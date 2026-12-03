import { describe, expect, it } from "vitest";
import {
  PID_PRESETS,
  computeFsrsCurve,
  computeOptimalFsrsInterval,
  fsrsRetention,
  simulatePidResponse,
} from "./labs";

describe("Craft & Lab mathematical solvers", () => {
  it("simulates a bounded 2nd-order PID step response across presets", () => {
    const critical = simulatePidResponse(PID_PRESETS.critical);
    const under = simulatePidResponse(PID_PRESETS.underdamped);
    const over = simulatePidResponse(PID_PRESETS.overdamped);

    expect(critical.points.length).toBeGreaterThan(50);
    expect(critical.overshootPct).toBeLessThanOrEqual(0.1);
    expect(critical.steadyStateError).toBeLessThan(0.05);
    expect(under.overshootPct).toBeGreaterThan(critical.overshootPct);
    expect(over.overshootPct).toBeLessThanOrEqual(1.0);
  });

  it("computes FSRS v4.5 forgetting curve and exact optimal review day", () => {
    expect(fsrsRetention(0, 10)).toBe(1);
    const optimal = computeOptimalFsrsInterval(10, 0.9);
    expect(optimal).toBeCloseTo(10, 5);
    expect(fsrsRetention(optimal, 10)).toBeCloseTo(0.9, 5);

    const curve = computeFsrsCurve(12, 0.85);
    expect(curve.points.length).toBe(81);
    expect(curve.optimalDay).toBeCloseTo(9 * 12 * (1 / 0.85 - 1), 5);
  });
});
