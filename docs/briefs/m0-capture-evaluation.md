# M0 capture evaluation

**Status:** Device probe and native builds ready; measurements blocked on host/device runtime availability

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

## Device-verification log — 2026-07-15

- The probe now retains and displays a session summary: delivered sample rates, channel counts, maximum frame count, average callback age, maximum callback age, and callback count. The same summary is emitted to the Metro console when capture stops.
- Expo prebuild generated the native iOS project and the audio config plugin supplied microphone permissions correctly.
- CocoaPods initially failed because pnpm resolved the optional `react-native-worklets` peer inside `react-native-audio-api`'s virtual store while the podspec tried to resolve it from the mobile app. Adding the already-compatible `react-native-worklets@0.10.2` as a direct mobile dependency fixed pod installation. This is a build-linkage correction, not an on-device capture failure.
- Xcode 26.3 currently reports Sam's paired iPhone 15 Pro on iOS 27.0 beta as unavailable, with `ddiServicesAvailable: false` and no device tunnel. Installation and measurements cannot proceed until Xcode can mount device support, usually after the phone is unlocked and connected by USB or Xcode is updated to a version supporting the installed iOS beta.
- Installed OpenJDK 17, Android command-line tools, API 36/build-tools 36.0.0, NDK 27.1, CMake 3.22.1, the Android emulator, and an API 36 Google APIs ARM64 system image. Created and booted `Humbird_M0_API_36` and installed the debug APK.
- The first Android native build exposed a corrupted generated C++ cache (valid headers were read as null-filled). After a Gradle/CMake clean, an ARM64-only rebuild completed successfully with `react-native-audio-api` linked. This confirms native compilation and packaging, not delivered PCM format.
- Runtime format verification remains pending. Under emulator/build memory pressure, the host null-filled the tracked root `package.json` and later corrupted Gradle's generated `executionHistory.bin`; the manifest was restored byte-for-byte from `HEAD`, Git object integrity passed, and a repository scan found no remaining null bytes outside ignored generated/dependency trees. Metro could not be brought up reliably before stopping the emulator to protect the worktree.
- A second Android attempt deleted and recreated the API 36 ARM64 AVD, regenerated the ignored native Android project, stopped the stale Gradle daemon, and rebuilt ARM64 with `--no-daemon --no-build-cache` while the emulator was stopped. The host again null-filled generated native code, this time a `react-native-safe-area-context` codegen header. The cross-package reproduction isolates the blocker to host storage/filesystem pressure; the format probe is paused until disk headroom is restored.
- A subsequent iOS recheck timed out while CoreDeviceService initialized. The last authoritative device state remains paired but unavailable with no mounted device-support services.
- The iOS critical path has moved to EAS internal distribution. Project `@ooabisabi/humbird` was created and linked. Device registration stopped at the Apple Developer login prompt per the no-secret rule, so no registration or install link exists yet.
- No device format or latency result is claimed yet. The custom Expo Module fallback is triggered only by an actual on-device capture failure or a failed format/latency measurement, not by missing host tooling.
