# ASK-SAM

1. [x] Obsidian vault configured at `/Users/samoteo/Obsidian/ooabi`.
2. [ ] Register bundle IDs `com.ooabi.humbird` in App Store Connect and Play Console. This blocks distribution, not development.
3. [ ] Provide 3 quiet-room hum recordings using “la-la,” 10–20 seconds each. Until they arrive, YIN tests use synthetic sine sweeps only; no hum fixtures will be fabricated. Tracked in SAM-117.
4. [ ] Create the RevenueCat app and provide its public SDK key before M6.
5. [ ] Provide 3–5 owned song files before M3.
6. [ ] Approve a GPU vendor before M3 after reviewing the per-job Modal-versus-Replicate estimate.
7. [ ] Provide Havoks `.otf`/`.woff2` files and confirm app/web embedding rights before the design pass.
8. [ ] Make the final price-point decision at M6.
9. [ ] Optional/deferred: repair local Xcode/CoreDevice support for the installed iOS beta only if cable deployment is wanted later. EAS internal distribution keeps this off the M0 critical path.
10. [ ] Complete any Expo/Apple login, two-factor, certificate, provisioning, or signing prompt raised by EAS. Codex must not create or store credentials.
11. [ ] Approve the stated cost before any EAS build that would exceed the free-tier quota.
12. [ ] Complete Apple Developer authentication for `eas device:create`. Device registration stopped at the Apple ID login prompt; Codex did not enter or store credentials. After Sam authenticates, Codex can provide the generated iPhone registration link.
13. [ ] Free substantial disk space before the Android format probe resumes. The macOS Data volume is 97% used with 17 GiB available, and a clean no-cache ARM64 rebuild again produced a null-filled generated native header while the emulator was stopped. Target at least 40–50 GiB free, then rerun the clean probe.
