# Humbird — Native Architecture v1
Working title (rename-ready, see §9). Supersedes the web-first plan. Locked from Sam's answers, 2026-07-10.
The design layer is deliberately absent — neutral shell until Sam's curation pass.

---

## 0. The Golden Demo (v1 success test, Sam's words)

> "I can hum, ask for a particular musical instrument from a song, and I can have music be pulled from it for me to edit. And I can get music sheets, and be able to switch from one instrument to another one with same notes in the music sheet. And the whole app built."

Every milestone below exists to make that sentence true on Sam's phone, on camera. It is the final gate.

---

## 1. Stack decision (answers Q1/Q2 + "SaaS at the same time")

**Expo + React Native + TypeScript, with thin native audio modules.** Not per-platform Swift/Kotlin apps.

Why this wins for this project:
- One codebase ships **iOS + Android simultaneously** (Q2) — Swift/Kotlin means two codebases, two build systems, half the velocity, and it kills the Codex pipeline that shipped Huh? and Paper Wings.
- The same codebase targets **web** (react-native-web + Expo web output). That is the "SaaS at the same time": app.humbird.* runs the same editor in the browser, sharing ~80% of code. We already proved the browser transcription path works (Basic Pitch runs client-side).
- The only thing full-Swift genuinely wins is ultra-low-latency audio — and we get that anyway by writing **small native modules** (Expo Modules API: Swift wrapping AVAudioEngine on iOS, Kotlin wrapping Oboe/AAudio on Android) for exactly the hot paths: mic capture, live pitch tracking, sample playback, mixing, limiter. Native where it matters, shared everywhere else.

Repo: single Expo app (expo-router), pnpm monorepo with `packages/engine` (audio/DSP/music model, platform-split), `packages/theory` (keys/chords/genre rules — pure TS, runs everywhere), `apps/mobile`, `apps/web`.

## 2. The audio & transcription engine (honest capability tiers)

**Tier 1 — Your voice and any single sound (on-device, free, instant).**
Mic → native capture module → live YIN/autocorrelation pitch tracking (~50 ms hops) painting notes as you hum → on stop, **Basic Pitch via ONNX Runtime on-device** refines the take into clean note events. Covers: hum, whistle, la-la, beatbox onsets, a single instrument, a bird, any monophonic sound. Zero marginal cost, works offline, this is the magic moment and it never touches a server.

**Tier 2 — Whole songs, dissected (cloud job).**
User-provided audio (file import, voice memo, a concert they recorded, an unplugged session) → uploaded → **stem separation** (Demucs-class model on a GPU worker) into vocals / drums / bass / guitar / piano / other → **per-stem transcription** (Basic Pitch / MT3-class) → returns a **multitrack project**: each stem is a track with editable notes and its own sheet music. This is "dissect the trio / the street musician / the singer" — real and shippable.

**Tier 3 — Full orchestra, per-chair.** Stated plainly: no model on earth today cleanly separates second violin from first. What ships is **section-level** dissection (strings/brass/winds/percussion via the Tier-2 pipeline) that keeps improving as separation models do — the architecture treats the separator as a swappable module so every model upgrade lands for free. This is a capability curve, not a wall.

**Import sources, exactly:** device files (Files app, Downloads), voice memos, in-app recording (that live concert you're standing at), AirDrop'd tracks. **Spotify / Apple Music links resolve to track identity + metadata (key, BPM, artwork)** — streaming services expose no raw audio to any third-party app, so the audio itself always comes from something the user has. Everything importable is dissectable, privately, immediately.

**Rights posture (one paragraph, then we build):** dissect and tweak anything you provide, privately — that's the practice-tool posture Moises and Chordify ship on today. **Publishing** to the feed or exporting for a podcast/video asks one question — "this is my original work / I hold the rights" — and original hums pass automatically. Creators' own compositions are theirs to monetize anywhere, which is the podcast/video soundtrack use case (Q5) and a clean edge over Suno's licensing tangle.

## 3. Playback, editing, notation

- **Instruments:** native sampler module (SFZ/soundfont playback) with CC0 instrument banks — piano, guitars, strings, brass, winds, marimba, drum kits. Swap instrument = swap bank; the notes never change (Sam's #17, literally).
- **Piano roll:** `@shopify/react-native-skia` canvas — 60 fps drag (pitch, time, length), quantize, transpose, velocity. This is the primary editing surface on phone.
- **Sheet music (Q9 = all):** notation rendered via VexFlow/OSMD in an embedded webview — **view, print, PDF export, MusicXML export, and basic notation editing** (note-level edits sync both ways with the roll). Full engraving-grade notation editing grows over versions; the roll guarantees nothing is ever uneditable.
- **Beat Lab + Mixer:** 16-step sequencer (synth kit + sampled kits), swing; per-track channel strip (fader/pan/mute/solo), one reverb send, **master limiter always on** (kid ears, no clipping).
- **Exports:** multitrack MIDI, MusicXML, PDF sheets, WAV/M4A mixdown, per-stem audio.

## 4. The agent (Q10 both, Q11 all three)

- **Voice + text.** Voice = on-device STT (Apple Speech / Android SpeechRecognizer) and system TTS out — no audio leaves the phone for the agent.
- **Powers:** (1) *edits on command* — tool-calls only against the project JSON: `transpose`, `quantize`, `set_tempo`, `swap_instrument`, `add_chord_pad(key)`, `set_swing`, `apply_style(genre)`, `humanize`; every action undoable; (2) *suggests* next moves from the user's `prefs` record (favorite keys, tempos, instruments, genres — learned by app code, not model magic); (3) *teaches in context* — theory panels keyed to the user's own melody.
- **Genre engine ("make it sound like jazz / classical / unplugged"):** deterministic music-theory rule packs — jazz = ii-V substitutions, extensions, swing; classical = voice-leading, arpeggiation; unplugged = acoustic banks, looser humanize; lo-fi, latin, etc. The agent narrates and applies packs; the packs are code, so results are instant, free, and consistent. Best-riffs/chords teaching content hangs off the same packs.
- **Discipline:** model-agnostic provider interface (Atlas pattern), per-user daily caps, global budget kill switch. Nothing here can drain credits.
- **Mascot:** the assistant speaks as the mascot (one character, working name Tuno — see chat note). Voice, name, and look are Sam's curation pass; the plumbing doesn't care what it's called.

## 5. Social (Q13 "look at Suno") + directory (Q14 back burner)

Suno-parity social at launch: public profiles, a feed of published tracks with plays/likes/comments, share links, one-tap export to TikTok/IG/Snapchat/X, and **remix-with-credit** (open someone's published project as a fork; credit chain preserved) — remix is our edge because our tracks are notes, not frozen audio.
**Musician directory:** schema and tables built now (profiles, instruments, ratings, contact-out links, no payments through us), UI shipped later — flipping it on is a screen, not a migration.

## 6. Kids, done properly (Q4 everyone / Q5 "proper")

Age gate at first run. **13+**: full product. **Under-13**: full *creation* studio, zero accounts, zero social, zero tracking, projects local to the device, purchases behind a parental gate — COPPA-clean because no data exists to mishandle. Same app, one branch at the gate. Nothing about this dilutes the DJ/singer/mixer experience.

## 7. Monetization (Q15: no free tier, charge immediately)

- **RevenueCat subscriptions, hard paywall** — the Cal AI pattern: onboarding delivers ONE magic moment (your first hum becomes music before your eyes), then the paywall stands between you and keeping/editing/exporting it. Trial toggle + weekly/annual options, paywall A/B via RevenueCat experiments.
- Cloud dissection (Tier 2) is compute we pay for → it's the flagship *paid* capability; on-device humming is the tease. The unit economics point the right way: the feature that costs us money is the feature people pay for.
- Price points set at launch from Suno (~$10/mo) and Cal-AI-class comps — final number is Sam's call. Under-13 purchases route through the parental gate.

## 8. Backend & data model

Supabase (new isolated project): Auth, Postgres + RLS, Storage (audio/stems/exports), Realtime (feed), Edge Functions (publish checks, share links). GPU worker for separation: queue row → worker (Modal or Replicate) → stems + transcriptions back to Storage — swappable vendor, per-user caps, cost logged per job.

Tables: `profiles`, `projects`, `tracks` (type: melody|drums|stem; notes JSON or pattern), `project_versions` (immutable undo/history), `imports` (source file, rights attestation), `stems`, `transcriptions`, `publishes` (feed), `likes`, `comments`, `remixes` (parent chain), `follows`, `prefs` (taste record), `musician_directory`, `subscriptions` (RevenueCat mirror), `agent_usage` (caps).

Analytics: PostHog (13+ only). Crash: Sentry.

## 9. Rename-readiness (Q3)

Everything brand-touching lives in one config: display name, slug, URL scheme, deep-link domains, bundle/package IDs behind `APP_VARIANT`, store metadata in fastlane-style files, no hardcoded "Humbird" strings in code (lint rule enforces it). Rename = one config PR + store-listing edits. Bundle IDs registered under ooabi with a neutral internal ID so the public name can change without breaking installs.

## 10. Milestones (gate-ordered; DONE = Sam's device screen recording in Linear)

- **M0 — Hum spike (kill-gate).** Expo app, one screen: mic → live note-trail → Basic Pitch ONNX on-device → roll → piano playback. Gate: 10 hums on Sam's iPhone, ≥7 recognizable, or the product dies at near-zero cost.
- **M1 — The instrument.** Roll editing, quantize, key detect, 6+ instruments via sampler module, MIDI/audio export.
- **M2 — Beat Lab + Mixer.** Sequencer, kits, swing, channel strips, limiter, multitrack export.
- **M3 — Dissection spike (the Golden Demo path).** File import → cloud stems → per-stem transcription → multitrack project. Gate: pull the bass line out of a song Sam owns, edit two notes, swap it to trumpet — recorded.
- **M4 — Sheet music.** Notation view/edit-basic, MusicXML, PDF, print; roll↔notation sync.
- **M5 — The agent + genre packs.** Voice+text, tool-calls, jazz/classical/unplugged packs v1, theory-in-context.
- **M6 — Money + onboarding.** RevenueCat hard paywall, age gate, first-hum-then-paywall onboarding, Android device pass.
- **M7 — Social.** Profiles, feed, likes/comments, share/export to socials, remix-with-credit, publish rights check. Directory schema live, UI dark.
- **M8 — Graphs + polish.** Melody analysis visuals, similarity-to-known-songs v1 (melodic contour match against open datasets), light gamification, store submissions both platforms, web (SaaS) target lit up.
- **M9 — Rest (1.1).** Rest corner: a curated listening space of live/unplugged, real-instrument calm tracks. Unplugged channel: a community stream auto-fed from published tracks tagged or detected as acoustic. Rest-loop generator: stretch a user's own melody into a 10–30 minute ambient arrangement with time-stretch and slow harmonic pads voiced from `packages/theory`; deterministic, with no per-minute AI cost. Store submissions remain at M8; M9 ships as the 1.1 release.
- **Final gate — the Golden Demo, verbatim, on camera.**

Design pass: Sam curates whenever he wants; the shell stays neutral until then. Standing rules apply throughout: CLAUDE.md principles, one fix per commit, Playbook lessons at every milestone, new chat per shipped feature.

## 11. Costs

- Dev/infra: rides existing Vercel/Supabase/Expo accounts; ~$0 new fixed until scale.
- GPU dissection: per-job pennies-to-dimes depending on track length and vendor — measured in M3, capped per user, and priced into the subscription. Nothing runs without a cap.
- Agent: capped per user + global kill switch; $0 until M5.
- One-time/Sam-only: Havoks license file, trademark search when he's ready, Apple/Google listings (accounts exist).

## 12. Sam-only actions (start of build)

1. Havoks .otf/.woff2 from the menu designer (+ confirm license covers app/web embedding) — needed only at design pass.
2. RevenueCat: create the Humbird app, send the public SDK key (M6).
3. Confirm bundle IDs to register (neutral internal ID recommended, §9).
4. Hand me 3–5 songs you own the files for — M3's test material.
5. Rest-playlists concept (Q16): pick a version after reading the chat explanation, or park it.
6. Final price point at M6; queue slot vs the open Money-Path blockers.
