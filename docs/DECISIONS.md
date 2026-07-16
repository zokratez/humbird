# Decision log

## 2026-07-15 — Use Spotify's released Basic Pitch ONNX model

**Context:** M0 requires an on-device Basic Pitch pass and a two-day time box. Spotify's current Python repository ships `nmp.onnx` (230,444 bytes), while its TypeScript repository supplies framing and note-event post-processing behavior.

**Choice:** Use the released ONNX artifact through `onnxruntime-react-native` 1.24.3, port the Apache-2.0 pre/post pipeline behind `Transcriber`, and compare real fixtures using `docs/briefs/m0-parity.md`. Convert again only if the released artifact fails parity.

**License correction:** The Build Order calls `basic-pitch-ts` MIT; current Spotify metadata says Apache-2.0 with dual-license repository terms. Humbird selects Apache-2.0 and preserves notices.

**Status:** Engine tests and typechecks pass. Real-fixture parity and device inference are pending; no synthetic hum fixtures were created.

**Cost to reverse:** Low because the runtime is behind the required swappable interface.

## 2026-07-14 — M0 audio capture path

**Context:** The architecture mentions Oboe/AAudio on Android, while Build Order 01 specifies an ordered M0 evaluation beginning with `react-native-audio-api`, followed by a custom native fallback.

**Choice:** Build Order 01 controls M0. Evaluate `react-native-audio-api` first. If it does not meet the M0 requirements within the half-day time-box, use an Expo Module with an `AVAudioEngine` input-node tap on iOS and `AudioRecord` on Android. Oboe/AAudio is the M1+ production-latency path, not an M0 requirement.

**Why:** This preserves the explicit kill-gate scope and avoids premature native optimization while keeping a deterministic fallback.

**Cost to reverse:** Low during M0 because capture is hidden behind an engine interface. Medium after downstream scheduling and playback depend on a concrete native implementation.

## 2026-07-14 — Verify evolving dependencies before adoption

**Context:** The capture, inference, and transcription libraries are actively evolving and their APIs cannot safely be inferred from memory.

**Choice:** Verify `react-native-audio-api`, `onnxruntime-react-native`, and `basic-pitch-ts` against current primary documentation or source before adding them as dependencies.

**Why:** This prevents the spike from beginning on deprecated, unsupported, or mismatched APIs.

**Cost to reverse:** None. This is a standing engineering practice.

## 2026-07-15 — M0 capture callback size and platform verification

**Context:** M0 permits frames no larger than 2,048 samples at 16 kHz. Device latency characteristics differ from emulator behavior.

**Choice:** Request 512-frame callbacks at 16 kHz, equivalent to 32 ms of audio per callback. Accept `react-native-audio-api` on iOS only if the device delivers stable mono PCM at the requested format and measured callback age is no greater than 120 ms. Use the Android emulator for delivered-format verification only; emulator latency does not count against the 120 ms budget. Measure real Android latency during M6's Android device pass.

**Why:** A 512-frame callback is tighter than the M0 ceiling and leaves more of the latency budget for capture delivery, pitch processing, and rendering. Emulator timing is not representative of physical Android audio hardware.

**Cost to reverse:** Low. Buffer length is isolated in the capture adapter. Moving to the custom Expo Module fallback changes native capture implementation but preserves the engine frame contract.

**Verification status (2026-07-15):** The Android API 36 ARM64 native build and APK installation succeeded, but no delivered-format result is recorded because host cache/filesystem corruption prevented a stable Metro/runtime session. Emulator timing remains diagnostic only. iOS remains unmeasured because Xcode CoreDevice cannot currently expose the paired iPhone as available. These host failures do not trigger the custom Expo Module fallback; that fallback requires an actual capture or format failure.

## 2026-07-15 — EAS development client is the iOS verification path

**Context:** Local Xcode/CoreDevice cannot currently expose Sam's iPhone running an iOS beta, and local pairing repair is not required to evaluate Humbird capture.

**Choice:** Register Sam's iPhone with EAS and distribute an internal iOS development-client build. After the one-time install, use Metro over Wi-Fi for normal iteration. Rebuild with EAS only when native dependencies or native configuration change. Stop before any build that would exceed the EAS free-tier quota and ask Sam first. Keep local Xcode repair optional and deferred.

**Why:** This removes local device-support compatibility from the M0 critical path while preserving real-device audio verification and explicit spend control.

**Cost to reverse:** Low. Local Xcode deployment can be restored later without changing application code or the capture interface.

## 2026-07-15 — Android host cache corruption root cause

**Context:** During the API 36 emulator build, valid native headers were intermittently read as null-filled, the tracked root manifest was null-filled, and Gradle later could not open its execution-history cache.

**Choice:** Treat critically low disk headroom as the primary host-level contributor. `df -h` showed the macOS Data volume at 97% used with 17 GiB available and the mounted iOS simulator runtime volume at 98% used. Wipe and recreate the Android AVD and generated Gradle/CMake state before rerunning the format-only probe. Do not interpret host cache corruption as a `react-native-audio-api` capture failure.

**Why:** Native compilation succeeded after a clean, while failures moved across unrelated caches and a tracked file. That pattern indicates host storage/cache instability rather than a deterministic library defect.

**Clean-rerun result:** The AVD was deleted and recreated, the ignored Android native project was regenerated from Expo prebuild, the stale Gradle daemon was stopped, and an ARM64 build ran with both the daemon and build cache disabled. The host again produced a null-filled generated header, this time in `react-native-safe-area-context`, while the emulator was stopped. This confirms the failure is cross-package host storage/cache corruption. Android format verification is paused until Sam frees substantial disk headroom.

**Cost to reverse:** None. Reclassify if a clean probe reproduces a library-specific failure with adequate disk headroom.
