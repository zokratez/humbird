import { readFileSync } from "node:fs";

export interface DecodedWav {
  samples: Float32Array;
  sampleRate: number;
}

export function readMonoPcmWav(path: string): DecodedWav {
  const bytes = readFileSync(path);
  if (
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WAVE"
  ) {
    throw new Error(`${path} is not a RIFF/WAVE file`);
  }

  let offset = 12;
  let format = 0;
  let channels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let data: Buffer | null = null;

  while (offset + 8 <= bytes.length) {
    const id = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (id === "fmt ") {
      format = bytes.readUInt16LE(start);
      channels = bytes.readUInt16LE(start + 2);
      sampleRate = bytes.readUInt32LE(start + 4);
      bitsPerSample = bytes.readUInt16LE(start + 14);
    } else if (id === "data") {
      data = bytes.subarray(start, start + size);
    }
    offset = start + size + (size % 2);
  }

  if (!data || sampleRate === 0 || channels === 0) {
    throw new Error(`${path} is missing WAV format or audio data`);
  }
  if (format !== 1 || bitsPerSample !== 16) {
    throw new Error(`${path} must be uncompressed 16-bit PCM WAV`);
  }

  const frameCount = data.length / (channels * 2);
  const samples = new Float32Array(frameCount);
  for (let frame = 0; frame < frameCount; frame += 1) {
    let sum = 0;
    for (let channel = 0; channel < channels; channel += 1) {
      sum += data.readInt16LE((frame * channels + channel) * 2) / 32_768;
    }
    samples[frame] = sum / channels;
  }

  return { samples, sampleRate };
}
