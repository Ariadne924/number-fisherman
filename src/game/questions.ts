import type { Difficulty, GameMode, Question, Round } from "../types";

const rangeFor = (difficulty: Difficulty) => difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 50;
const randint = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const choose = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export function makeQuestion(mode: GameMode, difficulty: Difficulty, id: number): Question {
  const max = rangeFor(difficulty);
  const actual = mode === "mixed" ? choose(["addition", "subtraction", "multiplication", "division"] as GameMode[]) : mode;
  if (actual === "number") { const n = randint(0, max); return { id: `${id}-${n}`, mode: actual, expression: `请钓数字 ${n}`, spokenText: `请钓数字 ${n}`, answer: n }; }
  if (actual === "addition") { const answer = randint(0, max); const a = randint(0, answer); return { id: `${id}-${a}`, mode: actual, expression: `${a} + ${answer - a} = ?`, spokenText: `${a} 加 ${answer - a} 等于几？`, answer }; }
  if (actual === "subtraction") { const a = randint(0, max); const b = randint(0, a); return { id: `${id}-${a}`, mode: actual, expression: `${a} − ${b} = ?`, spokenText: `${a} 减 ${b} 等于几？`, answer: a - b }; }
  if (actual === "multiplication") { const cap = difficulty === "easy" ? 5 : 9; const a = randint(1, cap), b = randint(1, cap); return { id: `${id}-${a}`, mode: actual, expression: `${a} × ${b} = ?`, spokenText: `${a} 乘 ${b} 等于几？`, answer: a * b }; }
  const divisor = randint(1, difficulty === "easy" ? 5 : 9), answer = randint(1, difficulty === "easy" ? 5 : 9);
  return { id: `${id}-${divisor}`, mode: "division", expression: `${divisor * answer} ÷ ${divisor} = ?`, spokenText: `${divisor * answer} 除以 ${divisor} 等于几？`, answer };
}

export function makeRound(mode: GameMode, difficulty: Difficulty, id: number): Round {
  const question = makeQuestion(mode, difficulty, id); const max = Math.max(rangeFor(difficulty), question.answer + 3);
  const count = difficulty === "easy" ? 4 : difficulty === "medium" ? 5 : 6;
  const values = new Set<number>([question.answer]); let safety = 0;
  while (values.size < count && safety++ < 80) { const gap = randint(-3, 3); const value = Math.max(0, Math.min(max, question.answer + (gap === 0 ? 1 : gap))); values.add(value); }
  for (let n = 0; values.size < count; n++) values.add((question.answer + n + 1) % (max + 1));
  return { question, options: [...values].sort(() => Math.random() - 0.5) };
}
