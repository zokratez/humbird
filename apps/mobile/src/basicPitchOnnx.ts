import {
  addPitchBendsToNoteEvents,
  ANNOTATIONS_FPS,
  BASIC_PITCH_SAMPLE_RATE,
  frameAudio,
  noteFramesToTime,
  outputToNotesPoly,
  resampleLinear,
  type BasicPitchNote,
  type Transcriber,
} from "@humbird/engine";
import { Asset } from "expo-asset";
import * as ort from "onnxruntime-react-native";

const modelAsset = require("../assets/models/basic-pitch-nmp.onnx");
const outputNames = {
  contours: "StatefulPartitionedCall:2",
  frames: "StatefulPartitionedCall:1",
  onsets: "StatefulPartitionedCall:0",
} as const;

function rows(tensor: ort.Tensor): number[][] {
  const [, time, bins] = tensor.dims;
  const values = tensor.data as Float32Array;
  return Array.from({ length: time }, (_, row) =>
    Array.from(values.subarray(row * bins, (row + 1) * bins)),
  );
}

export class OnnxBasicPitchTranscriber implements Transcriber {
  private session?: ort.InferenceSession;

  private async getSession(): Promise<ort.InferenceSession> {
    if (this.session) return this.session;
    const [asset] = await Asset.loadAsync(modelAsset);
    if (!asset.localUri)
      throw new Error("Basic Pitch model asset is unavailable");
    this.session = await ort.InferenceSession.create(asset.localUri);
    return this.session;
  }

  async transcribe(
    samples: Float32Array,
    sampleRate: number,
  ): Promise<BasicPitchNote[]> {
    const mono = resampleLinear(samples, sampleRate, BASIC_PITCH_SAMPLE_RATE);
    const session = await this.getSession();
    const frames: number[][] = [];
    const onsets: number[][] = [];
    const contours: number[][] = [];
    const wantedFrames = Math.floor(
      mono.length * (ANNOTATIONS_FPS / BASIC_PITCH_SAMPLE_RATE),
    );

    for (const window of frameAudio(mono)) {
      const input = new ort.Tensor("float32", window, [1, window.length, 1]);
      const output = await session.run({ [session.inputNames[0]]: input });
      const trim = 15;
      frames.push(...rows(output[outputNames.frames]).slice(trim, -trim));
      onsets.push(...rows(output[outputNames.onsets]).slice(trim, -trim));
      contours.push(...rows(output[outputNames.contours]).slice(trim, -trim));
    }

    frames.length = Math.min(frames.length, wantedFrames);
    onsets.length = Math.min(onsets.length, wantedFrames);
    contours.length = Math.min(contours.length, wantedFrames);
    return noteFramesToTime(
      addPitchBendsToNoteEvents(
        contours,
        outputToNotesPoly(frames, onsets, 0.25, 0.25, 5),
      ),
    );
  }
}
