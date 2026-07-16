import type { BasicPitchNote } from "./types.ts";

export interface ParityScore {
  precision: number;
  recall: number;
  f1: number;
  matched: number;
}

export function scoreNoteParity(
  actual: BasicPitchNote[],
  reference: BasicPitchNote[],
  onsetToleranceSeconds = 0.05,
  pitchToleranceSemitones = 0.5,
): ParityScore {
  const used = new Set<number>();
  let matched = 0;
  for (const note of actual) {
    const index = reference.findIndex(
      (candidate, candidateIndex) =>
        !used.has(candidateIndex) &&
        Math.abs(candidate.pitchMidi - note.pitchMidi) <=
          pitchToleranceSemitones &&
        Math.abs(candidate.startTimeSeconds - note.startTimeSeconds) <=
          onsetToleranceSeconds,
    );
    if (index >= 0) {
      used.add(index);
      matched += 1;
    }
  }
  const precision =
    actual.length === 0
      ? reference.length === 0
        ? 1
        : 0
      : matched / actual.length;
  const recall =
    reference.length === 0
      ? actual.length === 0
        ? 1
        : 0
      : matched / reference.length;
  const f1 =
    precision + recall === 0
      ? 0
      : (2 * precision * recall) / (precision + recall);
  return { precision, recall, f1, matched };
}
