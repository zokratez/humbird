# M0 Basic Pitch parity

## Contract

Humbird runs Spotify's released `nmp.onnx` locally through `onnxruntime-react-native`. Input is mono audio resampled to 22,050 Hz, framed into 43,844-sample windows with 30 overlapping output frames, and decoded into note events with pitch bends. The runtime is hidden behind the engine's `Transcriber` interface.

The implementation is time-boxed to two working days from 2026-07-15. If native ONNX inference and fixture parity are not proven by the end of that box, M0 uses the hidden-WebView fallback and records the native path as M1 debt.

## Reference capture and comparison

For each of Sam's three committed WAV fixtures, export the note events produced by the current Spotify Basic Pitch demo into adjacent `<fixture>.basicpitch.json`. Do not synthesize or substitute fixtures.

Match predicted and reference notes one-to-one. A match requires onset distance no more than 50 ms and pitch distance no more than 0.5 semitone. Report precision, recall, and F1 per fixture plus macro-average F1. "Within 10% F1" is interpreted as F1 >= 0.90, since reference self-comparison is 1.0. Duration and pitch-bend errors are diagnostic, not acceptance gates.

## Current evidence

- Spotify's official Python repository includes a released 230,444-byte ONNX model; no conversion is needed unless fixture checks fail.
- Engine framing, post-processing, pitch-bend decoding, and F1 matching are implemented and typechecked.
- Fixture parity remains pending because the three real hum recordings and their Spotify reference outputs have not landed.
- Device inference remains pending the development-client install.

## Provenance and licensing

The Build Order labels `spotify/basic-pitch-ts` as MIT. Current primary sources identify the package as Apache-2.0 and the repository offers Apache-2.0/GPL terms. Humbird uses Apache-2.0 and preserves Spotify's notices. Microsoft `onnxruntime-react-native` 1.24.3 is MIT-licensed.

