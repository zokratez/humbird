export interface NoteEvent {
  midiFloat: number;
  tStart: number;
  tEnd?: number;
  state: "live" | "refined";
}
