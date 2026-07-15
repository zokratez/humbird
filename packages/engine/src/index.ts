export interface AudioFrame {
  samples: Float32Array;
  sampleRate: 16000;
  capturedAtMs: number;
}

export interface AudioCapture {
  start(onFrame: (frame: AudioFrame) => void): Promise<void>;
  stop(): Promise<void>;
}
