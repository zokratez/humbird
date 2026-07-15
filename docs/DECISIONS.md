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

