// Compact strings encode ordered keys. Each color corresponds to one operator
// occurrence in the expression, so even two '+' signs can have different ranks.
export type Position = {
  order: string;
  colors: string;
  slots: string;
  tie: number;
  group: number;
  right: boolean;
  moves: string[];
};

export type Equation = { expression: string; paint: string; target: string };

export type Milestone = "start" | "four" | "modulo" | "paint" | "palette" | "custom" | "define" | "dual" | "group" | "factorial";
export type Hint = Exclude<Milestone, "start" | "four">;

export type Level = {
  intro?: Milestone;
  id: number;
  rows: Equation[];
  initial: Position;
  fixed?: "colors" | "operators";
  amp?: string;
  diamond?: string;
  choices?: string;
  locked?: string;
  limit?: number;
  allowTie?: boolean;
  allowGroup?: boolean;
  allowRight?: boolean;
};

export const symbols: Record<string, string> = {
  "+": "+", "-": "−", "*": "×", "/": "÷", "%": "%", "&": "&", "@": "◇"
};

export const colorNames: Record<string, string> = { B: "Blue", G: "Green", V: "Violet" };

export function positionKey({ order, colors, slots, tie, group, right }: Position) {
  return JSON.stringify([order, colors, slots, tie, group, right]);
}

export function groupPair(expression: string, index: number) {
  if (index < 0) return expression;
  const parts = expression.split(/([+*/%&@-])/);
  parts[2 * index] = "(" + parts[2 * index];
  parts[2 * index + 2] += ")";
  return parts.join("");
}

export function definitions(level: Level, slots: string) {
  let i = 0;
  const fill = (body = "") => body.replaceAll("?", () => slots[i++]);
  return [fill(level.amp), fill(level.diamond)];
}
