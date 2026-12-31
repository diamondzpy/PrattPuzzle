export type PuzzleSummary = {
  id: number;
  title: string;
};

export type PuzzleDetail = PuzzleSummary & {
  expression: string;
  target: string;
  defaultOrder: string[];
};
