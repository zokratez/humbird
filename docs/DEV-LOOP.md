# Humbird development loop

## iOS: EAS development client

Local Xcode and CoreDevice pairing are not on the critical path.

### First installation

1. Register Sam's iPhone with `eas device:create` and open the generated registration link once on that iPhone.
2. Confirm the device appears in `eas device:list`.
3. Before starting a build, confirm it is covered by the EAS free tier. If it would exceed the free-tier quota, stop and ask Sam before spending.
4. Run `eas build --profile dev --platform ios` from `apps/mobile`.
5. Open the EAS internal-distribution install link on the registered iPhone and install the Humbird development client.

Apple or Expo login, credential, certificate, provisioning, and signing prompts belong in `docs/ASK-SAM.md`. Never create, copy, or store secrets in the repository or vault.

### Normal iteration after installation

1. Start Metro from `apps/mobile` with `pnpm start --dev-client` while the Mac and iPhone are on the same Wi-Fi network.
2. Open Humbird on the iPhone and connect the development client to the Metro server.
3. JavaScript, TypeScript, styling, assets, and engine changes reload through Metro and do not require a new EAS build.
4. Create a new EAS development build only when native dependencies, config plugins, entitlements, permissions, native modules, or other native project settings change.

## Android: emulator format probe

The API 36 ARM64 emulator verifies delivered PCM format only. Emulator callback age and latency do not count against the 120 ms device budget. Real Android latency remains part of the M6 physical-device pass.

Before recreating or building the emulator, check `df -h`. Low disk headroom can corrupt Gradle, CMake, Metro, or emulator caches even before the filesystem reports completely full.

## Deferred local iOS tooling

Repairing Xcode/CoreDevice support for Sam's iOS beta is optional and deferred. Track it in `docs/ASK-SAM.md`; it does not block Humbird's EAS development-client loop.
