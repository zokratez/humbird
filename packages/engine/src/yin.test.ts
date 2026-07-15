import assert from "node:assert/strict";
import test from "node:test";

import {
  detectPitchYin,
  frequencyToMidi,
  transcribeMonoPcm,
  YIN_FRAME_SIZE,
} from "./yin.ts";

const SAMPLE_RATE = 16_000;

function sine(frequency: number, seconds: number): Float32Array {
  return Float32Array.from(
    { length: Math.floor(SAMPLE_RATE * seconds) },
    (_, index) =>
      Math.sin((2 * Math.PI * frequency * index) / SAMPLE_RATE) * 0.7,
  );
}

test("YIN resolves synthetic pitches within 10 cents", () => {
  for (const frequency of [110, 220, 440, 880]) {
    const result = detectPitchYin(
      sine(frequency, 0.2).subarray(0, YIN_FRAME_SIZE),
      {
        sampleRate: SAMPLE_RATE,
      },
    );
    assert.ok(result);
    assert.ok(
      Math.abs(result.midiFloat - frequencyToMidi(frequency)) * 100 < 10,
      `${frequency} Hz resolved to ${result.frequency} Hz`,
    );
  }
});

test("segmenter opens after stable voiced hops and closes on silence", () => {
  const tone = sine(440, 0.6);
  const silence = new Float32Array(Math.floor(SAMPLE_RATE * 0.3));
  const samples = new Float32Array(tone.length + silence.length);
  samples.set(tone);
  samples.set(silence, tone.length);

  const events = transcribeMonoPcm(samples, SAMPLE_RATE);
  const closed = events.find((event) => event.tEnd !== undefined);
  assert.ok(closed);
  assert.ok(Math.abs(closed.midiFloat - 69) < 0.1);
  assert.ok(closed.tEnd !== undefined);
  assert.ok(closed.tEnd > closed.tStart);
});

test("synthetic sine sweep yields finite, monotonic note events", () => {
  const duration = 2;
  const sweep = new Float32Array(SAMPLE_RATE * duration);
  let phase = 0;
  for (let index = 0; index < sweep.length; index += 1) {
    const progress = index / sweep.length;
    const frequency = 220 * 2 ** progress;
    phase += (2 * Math.PI * frequency) / SAMPLE_RATE;
    sweep[index] = Math.sin(phase) * 0.7;
  }
  const events = transcribeMonoPcm(sweep, SAMPLE_RATE);
  assert.ok(events.length > 0);
  assert.ok(events.every((event) => Number.isFinite(event.midiFloat)));
  assert.ok(
    events.every(
      (event, index) => index === 0 || event.tStart >= events[index - 1].tStart,
    ),
  );
});
