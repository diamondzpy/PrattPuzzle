import type { Hint } from "../../shared/game";

export const tips = {
  custom: "Use the left value for a and the right for b. Inside a definition, × and ÷ go before + and −.",
  define: "Drag a key into a slot, or tap a slot and then a key. You can reuse keys.",
  dual: "Use one arrangement to match both targets at once.",
  group: "Tap an operator to group its two numbers. Tap it again to remove the parentheses.",
  factorial: "Factorials go first. Multiply down to 1, so 3! = 3 × 2 × 1 = 6."
} satisfies Record<Exclude<Hint, "modulo" | "paint" | "palette">, string>;
