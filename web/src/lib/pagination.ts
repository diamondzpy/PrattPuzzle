export const PUZZLES_PER_PAGE = 30;

export function readPage(value: string | null, fallback = 1): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : fallback;
}
