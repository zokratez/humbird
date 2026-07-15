# M0 capture evaluation

**Status:** In progress

## Requirements

- Mono PCM delivered to the processing layer at 16 kHz; native downsampling is acceptable.
- Frames no larger than 2,048 samples.
- Mic-to-screen latency no greater than 120 ms.
- iOS device and Android emulator support.
- Fully offline operation.

## Evaluation order

1. Inspect the current `react-native-audio-api` recorder/streaming API and Expo support from primary documentation and source.
2. If it can plausibly satisfy every requirement, create the smallest device probe and measure it within the half-day total time-box.
3. Otherwise, implement an Expo Module using `AVAudioEngine` on iOS and `AudioRecord` on Android.

## Evidence and outcome

Pending primary-source review. Do not add an audio dependency until this section records the verified API surface and decision.

