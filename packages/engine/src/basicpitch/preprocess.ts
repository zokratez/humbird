import {
  AUDIO_WINDOW_SAMPLES,
  INPUT_HOP_SAMPLES,
  OVERLAP_SAMPLES,
} from "./constants.ts";

export function resampleLinear(
  input: Float32Array,
  sourceRate: number,
  targetRate: number,
): Float32Array {
  if (sourceRate <= 0 || targetRate <= 0)
    throw new Error("sample rates must be positive");
  if (sourceRate === targetRate) return input.slice();
  const length = Math.max(
    1,
    Math.round((input.length * targetRate) / sourceRate),
  );
  const output = new Float32Array(length);
  const ratio = sourceRate / targetRate;
  for (let i = 0; i < length; i += 1) {
    const position = i * ratio;
    const left = Math.min(Math.floor(position), input.length - 1);
    const right = Math.min(left + 1, input.length - 1);
    const mix = position - left;
    output[i] = input[left] * (1 - mix) + input[right] * mix;
  }
  return output;
}

// Mirrors spotify/basic-pitch-ts: prepend half the overlap, frame with padEnd.
export function frameAudio(samples: Float32Array): Float32Array[] {
  const prefix = Math.floor(OVERLAP_SAMPLES / 2);
  const paddedLength = prefix + samples.length;
  const frameCount = Math.max(
    1,
    Math.ceil((paddedLength - AUDIO_WINDOW_SAMPLES) / INPUT_HOP_SAMPLES) + 1,
  );
  return Array.from({ length: frameCount }, (_, frameIndex) => {
    const frame = new Float32Array(AUDIO_WINDOW_SAMPLES);
    const sourceStart = frameIndex * INPUT_HOP_SAMPLES - prefix;
    const copyStart = Math.max(0, sourceStart);
    const copyEnd = Math.min(
      samples.length,
      sourceStart + AUDIO_WINDOW_SAMPLES,
    );
    if (copyEnd > copyStart)
      frame.set(samples.subarray(copyStart, copyEnd), copyStart - sourceStart);
    return frame;
  });
}
