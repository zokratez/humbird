import assert from "node:assert/strict";
import test from "node:test";
import { scoreNoteParity } from "./parity.ts";

test("parity matching is one-to-one and tolerance bound", () => {
  const reference = [
    {
      pitchMidi: 60,
      startTimeSeconds: 1,
      durationSeconds: 0.5,
      amplitude: 0.8,
    },
  ];
  const actual = [
    {
      pitchMidi: 60.2,
      startTimeSeconds: 1.02,
      durationSeconds: 0.45,
      amplitude: 0.7,
    },
    {
      pitchMidi: 60.1,
      startTimeSeconds: 1.03,
      durationSeconds: 0.45,
      amplitude: 0.7,
    },
  ];
  assert.deepEqual(scoreNoteParity(actual, reference), {
    precision: 0.5,
    recall: 1,
    f1: 2 / 3,
    matched: 1,
  });
});
