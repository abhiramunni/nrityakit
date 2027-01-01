# NrityaKit — Bharatanatyam Practice, Beat by Beat

A tala metronome, adavu library, mudra flashcards and practice log for Bharatanatyam students — in plain language, with no sign-up.

**Live:** https://abhiramunni.github.io/nrityakit/

## What it does
- **Tala metronome** — Adi (8), Rupaka (6), Misra chapu (7), Khanda chapu (5) and Tisra ekam (3), with a beat ring where the gold dot is samam (beat one), laghu/drutam grouping chips, 40–160 bpm, an accented click on samam, a cycle counter, and a plain-words estimate of how long your chosen cycles take (10 cycles of Adi at 80 bpm = 1 minute).
- **Adavu library** — 8 adavu groups (Tatta, Natta, Visharu, Tatti Metti, Sarukkal, Kudittu Metti, Mandi, Teermanam) with sollukattu, counts, level filters, 1–3 mastery stars and a "practised today" tick.
- **Araimandi hold timer** — 30/60/90/120 second presets, progress ring, best completed hold, and a 5-point alignment checklist.
- **Mudra flashcards** — 12 single-hand (asamyuta) mudras with meaning, how to form them and common uses; flip, shuffle, mark known.
- **Mudra quiz** — 10 questions, meaning to mudra, best score saved.
- **Session builder** — 20/30/45/60 minute plans split into warm-up, araimandi, adavus, item practice and cool-down, with tick-off blocks and one-tap logging.
- **Practice log** — minutes, focus, week total, day streak, sample entries you can remove, copy-summary, two-tap erase.
- 6 plain-language guides, 3-step coach, cinematic curtain intro (tap-to-skip, quick on return).

## Design
Warm editorial palette (ivory paper, espresso ink, maroon, bronze/amber/terracotta), Fraunces + Inter, stage/proscenium layout with a scalloped valance and beat-ring centrepiece, Ken Burns AI-generated photography.

## Tech
Single `index.html`, no backend, no sign-up. Data in `localStorage` (`nrityakit_v1`) only. Photos: `nrityakit-hero.webp`, `nrityakit-flatlay.webp` with graceful fallbacks.

## QA
`qa-test.js` — 83 headless jsdom assertions, `node --check` clean, zero uncaught JS errors, no pictographic emoji.
Hand-checked: 10 cycles Adi(8) at 80 bpm = 1 minute; 20 cycles Rupaka(6) at 60 bpm = 2 minutes; session plans sum exactly (20/30/45/60); seed log = 95 minutes this week, 2-day streak.

## Important
NrityaKit supports your guru's teaching — it never replaces it. Tala counts and mudra uses follow common teaching; schools vary, so follow your guru where they differ. Stop and tell your guru if anything hurts.
