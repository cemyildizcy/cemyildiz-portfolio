export interface PidParams {
  kp: number;
  ki: number;
  kd: number;
}

export interface PidPoint {
  t: number;
  y: number;
}

export interface PidSimulationResult {
  points: PidPoint[];
  overshootPct: number;
  settlingTimeSec: number | null;
  steadyStateError: number;
  peakValue: number;
}

export const PID_PRESETS: Record<"critical" | "underdamped" | "overdamped", PidParams> = {
  critical: { kp: 4.0, ki: 0.0, kd: 2.8 },
  underdamped: { kp: 7.6, ki: 3.4, kd: 0.55 },
  overdamped: { kp: 2.5, ki: 0.0, kd: 4.8 },
};

/**
 * Discrete-time Euler simulation for a 2nd-order inertial-damper plant:
 *   m * y'' + c * y' = u(t)
 * with m = 1.0, c = 1.2 and unit step setpoint r = 1.0.
 * Uses derivative-on-measurement to prevent setpoint step kick.
 * At Ki = 0: omega_n = sqrt(Kp), zeta = (c + Kd) / (2 * sqrt(Kp)).
 * Thus Kp = 4.0, Ki = 0, Kd = 2.8 yields exact zeta = 1.0 (0.0% overshoot).
 */
export function simulatePidResponse(
  params: PidParams,
  durationSec = 10,
  dt = 0.02,
): PidSimulationResult {
  const m = 1.0;
  const c = 1.2;
  const setpoint = 1.0;
  const steps = Math.max(10, Math.round(durationSec / dt));

  let y = 0;
  let v = 0;
  let integral = 0;
  let peakValue = 0;

  const points: PidPoint[] = [{ t: 0, y: 0 }];

  for (let i = 1; i <= steps; i += 1) {
    const t = Number((i * dt).toFixed(3));
    const error = setpoint - y;
    integral = Math.max(-20, Math.min(20, integral + error * dt));

    const control = params.kp * error + params.ki * integral - params.kd * v;
    const accel = (control - c * v) / m;

    v += accel * dt;
    y += v * dt;

    if (!Number.isFinite(y) || Math.abs(y) > 50) {
      y = Math.max(-50, Math.min(50, y || 0));
      v = 0;
    }

    if (y > peakValue) {
      peakValue = y;
    }

    if (i % 2 === 0 || i === steps) {
      points.push({ t, y });
    }
  }

  const overshootPct = Math.max(0, (peakValue - setpoint) * 100);
  const steadyStateError = Math.abs(setpoint - y);

  // 2% settling band around setpoint = 1.0
  let lastOutsideIdx = -1;
  for (let i = 0; i < points.length; i += 1) {
    if (Math.abs(points[i].y - setpoint) > 0.02) {
      lastOutsideIdx = i;
    }
  }
  const settlingTimeSec =
    lastOutsideIdx === -1
      ? 0
      : lastOutsideIdx < points.length - 1
        ? points[lastOutsideIdx + 1].t
        : null;

  return {
    points,
    overshootPct,
    settlingTimeSec,
    steadyStateError,
    peakValue,
  };
}

export interface FsrsPoint {
  day: number;
  retention: number;
}

export function fsrsRetention(day: number, stabilityDays: number): number {
  const safeS = Math.max(0.1, stabilityDays);
  const safeT = Math.max(0, day);
  return 1 / (1 + safeT / (9 * safeS));
}

export function computeOptimalFsrsInterval(
  stabilityDays: number,
  targetRecall: number,
): number {
  const safeS = Math.max(0.1, stabilityDays);
  const clampedR = Math.max(0.5, Math.min(0.99, targetRecall));
  return 9 * safeS * (1 / clampedR - 1);
}

export function computeFsrsCurve(
  stabilityDays: number,
  targetRecall: number,
  maxDays?: number,
): {
  points: FsrsPoint[];
  optimalDay: number;
  horizonDays: number;
} {
  const optimalDay = computeOptimalFsrsInterval(stabilityDays, targetRecall);
  const horizonDays = maxDays ?? Math.max(30, Math.ceil(optimalDay * 1.8));
  const samples = 80;
  const points: FsrsPoint[] = [];

  for (let i = 0; i <= samples; i += 1) {
    const day = (i / samples) * horizonDays;
    points.push({
      day,
      retention: fsrsRetention(day, stabilityDays),
    });
  }

  return {
    points,
    optimalDay,
    horizonDays,
  };
}
