import type { Suggestion } from "./schema";

export const GAMMA = 1;

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

export function actionLine(k: number, gamma = GAMMA): { A: number; M: number }[] {
  const pts: { A: number; M: number }[] = [];
  for (let i = 0; i <= 120; i++) {
    const A = 0.05 + (0.95 * i) / 120;
    pts.push({ A, M: Math.min(1.08, k / Math.pow(A, gamma)) });
  }
  return pts;
}

export const score = (M: number, A: number, gamma = GAMMA) => M * Math.pow(A, gamma);

export const passes = (M: number, A: number, k: number, gamma = GAMMA) =>
  score(M, A, gamma) >= k;

export function project(baseM: number, baseA: number, applied: Suggestion[]) {
  let M = baseM;
  let A = baseA;
  for (const s of applied) {
    if (s.lever === "motivation") M = clamp(M + s.delta);
    else A = clamp(A + s.delta);
  }
  return { M, A };
}

export function confidenceLabel(c: number): { label: string; tone: "ok" | "warn" | "low" } {
  if (c >= 0.75) return { label: "High confidence", tone: "ok" };
  if (c >= 0.45) return { label: "Medium confidence", tone: "warn" };
  return { label: "Low-confidence estimate", tone: "low" };
}
