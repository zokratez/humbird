# Decision log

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
