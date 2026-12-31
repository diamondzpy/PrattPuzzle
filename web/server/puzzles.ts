import type { Level } from "../shared/game.js";

type Options = Omit<Level, "id" | "initial" | "rows"> & {
  colors?: string;
  paint?: string;
  slots?: string;
  second?: [string, number, string?];
};

function level(expression: string, target: number, order: string, options: Options = {}): Omit<Level, "id"> {
  const { colors = "", paint = "", slots = "", second, ...rules } = options;
  const rows = [{ expression, target: String(target), paint }];
  if (second) rows.push({ expression: second[0], target: String(second[1]), paint: second[2] ?? "" });
  return {
    initial: { order, colors, slots, group: -1, tie: -1, right: false, moves: [] },
    rows,
    ...rules
  };
}

const campaign = [
  // 1–3 · Either side of a subtraction
  level("10-3+2", 5, "-+", { intro: "start" }),
  level("12+4-6+3", 13, "+-"),
  level("25-6+3-2+4", 10, "-+"),

  // 4–8 · Four keys
  level("6+2*4-8/2", 28, "*/+-", { intro: "four" }),
  level("18/3+3*2-1", 5, "*/+-"),
  level("24/6-2*3+1", 7, "/+*-"),
  level("30/5+1*7-3", 32, "*/+-"),
  level("8*3-6/2+1*4", 23, "-+*/"),

  // 9–13 · Remainders
  level("17%5+3", 1, "%+", { intro: "modulo" }),
  level("20-3*4%7", 8, "*%-"),
  level("6+19%5*3-2", 10, "+%*-"),
  level("32/4+7%5*2", 64, "/%*+"),
  level("9*4-18/3%5+2", 4, "%*/+-"),

  // 14–18 · Color outranks the symbol
  level("8*6-2+1", 24, "*-+", { intro: "paint", colors: "BG", paint: "GBB", fixed: "colors" }),
  level("7+2*5-3+1", 43, "*+-", { colors: "GB", paint: "GGBB", fixed: "colors" }),
  level("20-8/2+3*2", 18, "*/+-", { colors: "BG", paint: "BBGG", fixed: "colors" }),
  level("6*3+2-9%4+1", 30, "%*+-", { colors: "GB", paint: "BBGGG", fixed: "colors" }),
  level("3+5*8-2*4+6", 129, "-+*", { colors: "VBG", paint: "GVVBB", fixed: "colors" }),

  // 19–23 · Move the palette, then both rows
  level("8*3+2", 40, "*+", { intro: "palette", colors: "GB", paint: "GB", fixed: "operators" }),
  level("16-4*2+3", 11, "*+-", { colors: "BGV", paint: "BGV", fixed: "operators" }),
  level("12-2*3-8/2-3*2+4", 36, "*/+-", { colors: "VGB", paint: "BGGVVBB", fixed: "operators" }),
  level("12-2*3+4*2", 38, "*-+", { colors: "BG", paint: "GGBB" }),
  level("4+6*3-2+5*4", -110, "+*-", { colors: "BGV", paint: "GBBVV" }),

  // 24–28 · A new definition on each board
  level("3&4+2", 15, "&+", { intro: "custom", amp: "a+2*b" }),
  level("9-3&2*4", 56, "*&-", { amp: "2*a+b" }),
  level("3*2&5+7-2", 48, "+&*-", { amp: "a*b+1" }),
  level("12&3-4*2+5", 57, "*-+&", { amp: "(a-b)*2" }),
  level("22%7&3+5*2", 6, "&%*+", { amp: "a*a-b" }),

  // 29–33 · Compose two operators
  level("2&3@4", 15, "&@", { amp: "2*a+b", diamond: "a*b-1" }),
  level("3+2@5&4", 31, "+@&", { amp: "a+2*b", diamond: "a*b+2" }),
  level("8&3*2@4-1", 39, "*-@&", { amp: "a-b", diamond: "2*a+b" }),
  level("18/3@2+4&1", 6, "/@&+", { amp: "(a+b)*2", diamond: "a*b-1" }),
  level("4@2&3+7*2-5", 143, "&@*+-", { amp: "a+b*b", diamond: "a*b+a" }),

  // 34–38 · Fill the operator sockets
  level("7&3", 21, "&", { intro: "define", amp: "a?b", slots: "+", choices: "+-*" }),
  level("4&3+2", 20, "&+", { amp: "a?b", slots: "-", choices: "-*" }),
  level("5&2", 6, "&", { amp: "(a?b)?b", slots: "++", choices: "+-*" }),
  level("8-2&3", 7, "-&", { amp: "(a?b)?a", slots: "+-", choices: "+-*" }),
  level("3&4+2*5", 30, "*&+", { amp: "a?(b?2)", slots: "**", choices: "+-*/" }),

  // 39–45 · One arrangement, two targets
  level("2&1", 1, "&", { intro: "dual", amp: "(a?b)?b", slots: "++", choices: "+-*", second: ["4&2", 4] }),
  level("1-2+7*5", 34, "*+-", { second: ["4*6-2+3", 19] }),
  level("3&3+3", 15, "&+", { amp: "(a?b)?a", slots: "++", choices: "+-*", second: ["5+6&2", 11] }),
  level("6*3-2+1", 17, "*+-", { colors: "BG", paint: "GBB", second: ["9-2*4+2", 3, "GGB"] }),
  level("6&6@4", 96, "&@", { amp: "a?b", diamond: "2*a?b", slots: "+-", choices: "+-*", second: ["1@2&1", 4] }),
  level("8&3+2*4", 28, "*&+", { colors: "GB", paint: "BGG", amp: "a?b", slots: "+", choices: "+-*", second: ["2*5&3+4", 11, "BBG"] }),
  level("9&3@2-4", 14, "@&-", { colors: "BG", paint: "GBB", amp: "(a?b)?b", diamond: "a+b*2", slots: "++", choices: "+-*", second: ["8-3&2@4", 78, "BGG"] }),

  // 46–52 · Rule variations
  level("7+3*8-12/2", 74, "*/+-", { locked: "/" }),
  level("4*6-3+8/2", 22, "*/+-", { limit: 2 }),
  level("20-8-3*2+1", 21, "*+-", { allowRight: true }),
  level("30-13%5-2+3", 28, "%+-", { fixed: "operators", allowTie: true }),
  level("8-2*3-4+5*2", 6, "*+-", { intro: "group", allowGroup: true }),
  level("3!+5*6-2", 44, "*+-", { intro: "factorial", second: ["4!-7+4*1", 21] }),
  level("3!&2+4*3-1", 97, "&*+-", { amp: "(a?b)?b", slots: "+-", choices: "+-*", colors: "BGV", paint: "BBGV", second: ["3*2&4-5+1", 32, "BGVV"] })
];

export const LEVELS: Level[] = campaign.map((data, index) => ({ ...data, id: index + 1 }));
