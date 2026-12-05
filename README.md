# Humbird

Humbird is a native hum-to-editable-music studio. You hum a melody, then work with the notes — including switching the instrument that plays them.

This repository is a [pnpm](https://pnpm.io) monorepo. What is in the tree today:

- `apps/mobile` — an [Expo](https://expo.dev) / React Native app (Expo Router) that runs on-device pitch detection with YIN and [Basic Pitch](https://github.com/spotify/basic-pitch) via ONNX Runtime.
- `packages/engine` — shared audio helpers: WAV decoding, YIN, and Basic Pitch preprocess/postprocess, with tests.
- `packages/theory` — a TypeScript package reserved for music-theory helpers. It is still a stub.
- `apps/web` — a placeholder folder (README only). The web editor is not implemented in this tree.
- `docs/` — architecture notes and the development loop.

## Scripts

```sh
pnpm test
pnpm typecheck
```

The mobile app lives in `apps/mobile`. From that package: `pnpm start`, `pnpm ios`, or `pnpm android`.
