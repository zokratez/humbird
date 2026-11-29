// Metamorphic / property tests for the YIN pitch detector.
// Seeded PRNG (mulberry32), so every run checks the same 250 random cases per property.
import assert from "node:assert/strict";
import test from "node:test";

import { detectPitchYin, frequencyToMidi, YIN_FRAME_SIZE } from "./yin.ts";

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RUNS = 250;
const RATES = [16_000, 22_050, 44_100, 48_000];

function tone(
  f: number,
  sampleRate: number,
  amp: number,
  phase: number,
  h2 = 0,
  dc = 0,
): Float32Array {
  return Float32Array.from({ length: YIN_FRAME_SIZE }, (_, i) => {
    const w = (2 * Math.PI * f * i) / sampleRate + phase;
    return dc + amp * (Math.sin(w) + h2 * Math.sin(2 * w));
  });
}

const cents = (a: number, b: number) =>
  Math.abs(frequencyToMidi(a) - frequencyToMidi(b)) * 100;

function cases(
  seed: number,
  run: (
    f: number,
    sr: number,
    amp: number,
    phase: number,
    rnd: () => number,
  ) => void,
) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < RUNS; i += 1) {
    const sr = RATES[Math.floor(rnd() * RATES.length)];
    // The 2048-sample frame must hold >= 2 periods: f >= 2 * sr / 2048 (about 47 Hz at 48 kHz).
    const f = 80 + rnd() * 920;
    run(f, sr, 0.05 + rnd() * 0.95, rnd() * 2 * Math.PI, rnd);
  }
}

test("pure sine 80–1000 Hz, any phase/amplitude/sample rate: detected within ±10 cents", () => {
  cases(1, (f, sr, amp, phase) => {
    const r = detectPitchYin(tone(f, sr, amp, phase), { sampleRate: sr });
    assert.ok(r, `no pitch for ${f.toFixed(2)} Hz @ ${sr}`);
    assert.ok(
      cents(r.frequency, f) < 10,
      `${f.toFixed(2)} Hz @ ${sr} -> ${r.frequency.toFixed(2)} Hz`,
    );
  });
});

test("metamorphic: scaling the amplitude does not change the pitch", () => {
  cases(2, (f, sr, amp, phase, rnd) => {
    const k = 0.1 + rnd() * 9.9;
    const a = detectPitchYin(tone(f, sr, amp, phase), { sampleRate: sr });
    const b = detectPitchYin(tone(f, sr, amp * k, phase), { sampleRate: sr });
    assert.ok(a && b);
    assert.ok(
      cents(a.frequency, b.frequency) < 0.01,
      `${a.frequency} vs ${b.frequency} (k=${k})`,
    );
  });
});

test("metamorphic: adding a DC offset does not change the pitch", () => {
  cases(3, (f, sr, amp, phase, rnd) => {
    const dc = (rnd() - 0.5) * 0.5;
    const a = detectPitchYin(tone(f, sr, amp, phase), { sampleRate: sr });
    const b = detectPitchYin(tone(f, sr, amp, phase, 0, dc), {
      sampleRate: sr,
    });
    assert.ok(a && b);
    assert.ok(
      cents(a.frequency, b.frequency) < 0.5,
      `${a.frequency} vs ${b.frequency} (dc=${dc})`,
    );
  });
});

test("no octave error with a 2nd harmonic up to 50% of the fundamental", () => {
  cases(4, (f, sr, amp, phase, rnd) => {
    const h2 = rnd() * 0.5;
    const r = detectPitchYin(tone(f, sr, amp * 0.6, phase, h2), {
      sampleRate: sr,
    });
    assert.ok(r, `no pitch for ${f.toFixed(2)} Hz + h2=${h2.toFixed(2)}`);
    assert.ok(
      cents(r.frequency, f) < 25,
      `${f.toFixed(2)} Hz + h2=${h2.toFixed(2)} -> ${r.frequency.toFixed(2)} Hz`,
    );
  });
});

test("silence returns null; output is always finite with probability in [0, 1]", () => {
  for (const sr of RATES)
    assert.equal(
      detectPitchYin(new Float32Array(YIN_FRAME_SIZE), { sampleRate: sr }),
      null,
    );
  const rnd = mulberry32(5);
  for (let i = 0; i < RUNS; i += 1) {
    const noise = Float32Array.from(
      { length: YIN_FRAME_SIZE },
      () => rnd() * 2 - 1,
    );
    const r = detectPitchYin(noise, { sampleRate: 16_000 });
    if (r) {
      assert.ok(Number.isFinite(r.frequency) && Number.isFinite(r.midiFloat));
      assert.ok(
        r.probability >= 0 && r.probability <= 1,
        `probability ${r.probability}`,
      );
    }
  }
});
