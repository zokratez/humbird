export interface AudioFrame {
  samples: Float32Array;
  sampleRate: 16000;
  capturedAtMs: number;
}

export interface AudioCapture {
  start(onFrame: (frame: AudioFrame) => void): Promise<void>;
  stop(): Promise<void>;
}

export * from "./basicpitch/constants.ts";
export * from "./basicpitch/parity.ts";
export * from "./basicpitch/postprocess.ts";
export * from "./basicpitch/preprocess.ts";
export * from "./basicpitch/types.ts";
