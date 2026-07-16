export interface BasicPitchNote {
  pitchMidi: number;
  startTimeSeconds: number;
  durationSeconds: number;
  amplitude: number;
  pitchBends?: number[];
}

export interface ModelOutputs {
  frames: number[][];
  onsets: number[][];
  contours: number[][];
}

export interface BasicPitchModelRunner {
  run(window: Float32Array): Promise<ModelOutputs>;
}

export interface Transcriber {
  transcribe(
    samples: Float32Array,
    sampleRate: number,
  ): Promise<BasicPitchNote[]>;
}
