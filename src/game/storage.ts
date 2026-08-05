const KEY = "number-fisherman-v2";
export interface Saved { score: number; catches: string[]; sound: boolean; tutorial: boolean; }
const fallback: Saved = { score: 0, catches: [], sound: true, tutorial: false };
export function load(): Saved { try { return { ...fallback, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return fallback; } }
export function save(value: Partial<Saved>): Saved { const next = { ...load(), ...value }; localStorage.setItem(KEY, JSON.stringify(next)); return next; }
