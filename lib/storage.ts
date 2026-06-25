import type { Creds } from "./types";

const CREDS_KEY = "fogg_creds";
const SPLIT_KEY = "fogg_split";

export function getCreds(): Creds | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CREDS_KEY);
    return raw ? (JSON.parse(raw) as Creds) : null;
  } catch {
    return null;
  }
}

export function setCreds(c: Creds): void {
  sessionStorage.setItem(CREDS_KEY, JSON.stringify(c));
}

export function clearCreds(): void {
  sessionStorage.removeItem(CREDS_KEY);
}

export function getSplitRatio(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SPLIT_KEY);
    return raw ? parseFloat(raw) : null;
  } catch {
    return null;
  }
}

export function setSplitRatio(r: number): void {
  sessionStorage.setItem(SPLIT_KEY, String(r));
}
