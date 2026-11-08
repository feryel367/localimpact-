import type { Place } from "./catalog";

const STOP_WORDS = new Set(
  "le la les un une des du de d l au aux et ou a en dans sur sous pour par avec sans ne pas plus est sont ce cette ces qui que".split(" "),
);

const MIN_SCORE = 0.3;
const SAME_PLACE_BONUS = 0.2;
const MAX_MATCHES = 3;

type Comparable = { title: string; place: Place };

/** Lower-cased, accent-free significant words: "L'éclairage" gives {"eclairage"}. */
export function keywords(text: string) {
  const words = text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
  return new Set(words);
}

/** Share of words in common between both sets (Jaccard index), from 0 to 1. */
function overlap(a: Set<string>, b: Set<string>) {
  const common = [...a].filter((word) => b.has(word)).length;
  const total = a.size + b.size - common;
  return total === 0 ? 0 : common / total;
}

/** The existing reports that most likely describe the same problem as `draft`. */
export function findSimilar<T extends Comparable>(draft: Comparable, existing: T[]): T[] {
  const draftWords = keywords(draft.title);
  if (draftWords.size === 0) return [];

  return existing
    .map((report) => {
      const shared = overlap(draftWords, keywords(report.title));
      const bonus = shared > 0 && report.place === draft.place ? SAME_PLACE_BONUS : 0;
      return { report, score: shared + bonus };
    })
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_MATCHES)
    .map(({ report }) => report);
}
