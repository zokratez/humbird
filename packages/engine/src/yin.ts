export interface YinOptions {
  sampleRate: number;
  threshold?: number;
  minFrequency?: number;
  maxFrequency?: number;
}

export interface PitchObservation {
  frequency: number;
  midiFloat: number;
  probability: number;
}

export interface LiveNoteEvent {
  midiFloat: number;
  tStart: number;
  tEnd?: number;
  state: "live";
}

export const YIN_FRAME_SIZE = 2_048;
export const YIN_HOP_SIZE = 512;
export const YIN_THRESHOLD = 0.15;

export function frequencyToMidi(frequency: number): number {
  return 69 + 12 * Math.log2(frequency / 440);
}

export function detectPitchYin(
  frame: Float32Array,
  {
    sampleRate,
    threshold = YIN_THRESHOLD,
    minFrequency = 65,
    maxFrequency = 1_200,
  }: YinOptions,
): PitchObservation | null {
  if (frame.length < 2) return null;

  const minTau = Math.max(2, Math.floor(sampleRate / maxFrequency));
  const maxTau = Math.min(
    Math.floor(sampleRate / minFrequency),
    Math.floor(frame.length / 2),
  );
  if (minTau >= maxTau) return null;

  const difference = new Float64Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau += 1) {
    let sum = 0;
    const limit = frame.length - tau;
    for (let index = 0; index < limit; index += 1) {
      const delta = frame[index] - frame[index + tau];
      sum += delta * delta;
    }
    difference[tau] = sum;
  }

  const cumulative = new Float64Array(maxTau + 1);
  cumulative[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau += 1) {
    runningSum += difference[tau];
    cumulative[tau] =
      runningSum === 0 ? 1 : (difference[tau] * tau) / runningSum;
  }

  let tauEstimate = -1;
  for (let tau = minTau; tau <= maxTau; tau += 1) {
    if (cumulative[tau] >= threshold) continue;
    while (tau + 1 <= maxTau && cumulative[tau + 1] < cumulative[tau]) {
      tau += 1;
    }
    tauEstimate = tau;
    break;
  }
  if (tauEstimate < 0) return null;

  const previous = cumulative[Math.max(1, tauEstimate - 1)];
  const current = cumulative[tauEstimate];
  const next = cumulative[Math.min(maxTau, tauEstimate + 1)];
  const denominator = 2 * (2 * current - next - previous);
  const adjustment = denominator === 0 ? 0 : (next - previous) / denominator;
  const refinedTau = tauEstimate + Math.max(-1, Math.min(1, adjustment));
  const frequency = sampleRate / refinedTau;

  return {
    frequency,
    midiFloat: frequencyToMidi(frequency),
    probability: Math.max(0, Math.min(1, 1 - current)),
  };
}

function medianOfThree(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  if (values.length < 3) return values[values.length - 1];
  return [...values.slice(-3)].sort((a, b) => a - b)[1];
}

export class LiveNoteSegmenter {
  private voicedRun: Array<{ midi: number; time: number }> = [];
  private recentPitches: number[] = [];
  private active: LiveNoteEvent | null = null;
  private activePitchSum = 0;
  private activePitchCount = 0;
  private unvoicedHops = 0;

  push(midiFloat: number | null, timeSeconds: number): LiveNoteEvent[] {
    const emitted: LiveNoteEvent[] = [];

    if (midiFloat === null || !Number.isFinite(midiFloat)) {
      this.voicedRun = [];
      this.recentPitches = [];
      if (this.active) {
        this.unvoicedHops += 1;
        if (this.unvoicedHops >= 3) emitted.push(this.close(timeSeconds));
      }
      return emitted;
    }

    this.unvoicedHops = 0;
    this.recentPitches.push(midiFloat);
    if (this.recentPitches.length > 3) this.recentPitches.shift();
    const smoothed = medianOfThree(this.recentPitches);

    if (this.active) {
      const runningMean = this.activePitchSum / this.activePitchCount;
      if (Math.abs(smoothed - runningMean) * 100 > 80) {
        emitted.push(this.close(timeSeconds));
        this.voicedRun = [{ midi: smoothed, time: timeSeconds }];
        return emitted;
      }
      this.activePitchSum += smoothed;
      this.activePitchCount += 1;
      this.active.midiFloat = this.activePitchSum / this.activePitchCount;
      return emitted;
    }

    const candidateMean =
      this.voicedRun.reduce((sum, value) => sum + value.midi, 0) /
      Math.max(1, this.voicedRun.length);
    if (
      this.voicedRun.length > 0 &&
      Math.abs(smoothed - candidateMean) * 100 > 40
    ) {
      this.voicedRun = [];
    }
    this.voicedRun.push({ midi: smoothed, time: timeSeconds });

    if (this.voicedRun.length >= 5) {
      this.activePitchSum = this.voicedRun.reduce(
        (sum, value) => sum + value.midi,
        0,
      );
      this.activePitchCount = this.voicedRun.length;
      this.active = {
        midiFloat: this.activePitchSum / this.activePitchCount,
        tStart: this.voicedRun[0].time,
        state: "live",
      };
      this.voicedRun = [];
      emitted.push({ ...this.active });
    }

    return emitted;
  }

  finish(timeSeconds: number): LiveNoteEvent[] {
    return this.active ? [this.close(timeSeconds)] : [];
  }

  private close(timeSeconds: number): LiveNoteEvent {
    const closed = { ...this.active!, tEnd: timeSeconds };
    this.active = null;
    this.activePitchSum = 0;
    this.activePitchCount = 0;
    this.unvoicedHops = 0;
    return closed;
  }
}

export function transcribeMonoPcm(
  samples: Float32Array,
  sampleRate = 16_000,
): LiveNoteEvent[] {
  const segmenter = new LiveNoteSegmenter();
  const notes: LiveNoteEvent[] = [];

  for (
    let offset = 0;
    offset + YIN_FRAME_SIZE <= samples.length;
    offset += YIN_HOP_SIZE
  ) {
    const observation = detectPitchYin(
      samples.subarray(offset, offset + YIN_FRAME_SIZE),
      { sampleRate },
    );
    notes.push(
      ...segmenter.push(observation?.midiFloat ?? null, offset / sampleRate),
    );
  }

  notes.push(...segmenter.finish(samples.length / sampleRate));
  return notes;
}
