export type GameMode = "number" | "addition" | "subtraction" | "multiplication" | "division" | "mixed";
export type Difficulty = "easy" | "medium" | "hard";
export type HookState = "idle" | "moving" | "dropping" | "caught" | "returning" | "feedback";
export interface Question { id: string; expression: string; answer: number; mode: GameMode; spokenText: string; }
export interface Round { question: Question; options: number[]; }
export interface GameResult { score: number; correct: number; attempts: number; hints: number; catches: string[]; }
