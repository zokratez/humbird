# M0 capture evaluation

**Status:** Device probe ready; measurements pending on iPhone and Android emulator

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

## Primary-source review — 2026-07-14

- Software Mansion's current `AudioRecorder` documentation exposes `onAudioReady` raw floating-point PCM callbacks with requested `sampleRate`, `bufferLength`, and `channelCount`. It explicitly warns that delivered values may vary with device capabilities.
- The current Expo setup uses the package's config plugin and requires a development build rather than Expo Go.
- Published package checked: `react-native-audio-api@0.13.1`. Its React and React Native peers accept this repo's versions. `react-native-worklets` is an optional peer and is not required for the recorder callback path.
- The installed source confirms recording permission APIs, one active callback subscription, `AudioBuffer.getChannelData()`, and callback metadata containing frame count and capture-relative time.
- ONNX Runtime's official React Native documentation confirms `onnxruntime-react-native` is the supported Android/iOS package. Published package checked: `1.24.3`; it accepts this repo's React and React Native versions. It is not added yet because refined transcription is outside the capture probe.
- Spotify's official `basic-pitch-ts` repository publishes `@spotify/basic-pitch@1.0.1`, resamples inputs to 22,050 Hz, uses TensorFlow.js, and has not published a release since 2022. Its preprocessing and postprocessing remain reference material; it is not suitable as a drop-in native runtime. It is not added yet.

Primary sources:

- https://docs.swmansion.com/react-native-audio-api/docs/inputs/audio-recorder/
- https://docs.swmansion.com/react-native-audio-api/docs/fundamentals/getting-started/
- https://github.com/software-mansion/react-native-audio-api
- https://onnxruntime.ai/docs/get-started/with-javascript/react-native.html
- https://github.com/microsoft/onnxruntime/tree/main/js/react_native
- https://github.com/spotify/basic-pitch-ts

## Provisional decision

Proceed with `react-native-audio-api` for the M0 device probe. The checked API can request mono PCM at 16 kHz in 512-frame callbacks, comfortably below the 2,048-frame ceiling. Only device measurement can establish whether actual format delivery and mic-to-screen latency meet the gate.

The neutral M0 screen reports actual sample rate, channel count, frame count, and callback age. Accept this option only after an iPhone and Android emulator show mono 16 kHz, frames no larger than 2,048, and end-to-end mic-to-screen latency no greater than 120 ms. If any requirement fails within the half-day total time-box, use the documented Expo Module fallback: `AVAudioEngine` on iOS and `AudioRecord` on Android.
