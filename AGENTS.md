# Drift

Sleep soundscapes — Vite SPA (not TanStack Start). React 19 + Tailwind v4 +
React Router + optional Supabase. Dark night theme.

## Map

- `src/lib/sounds.ts` — the 6 soundscapes (rain, ocean, forest, brown, fire,
  wind): catalog entries + `SleepEngine`, which synthesizes each sound from
  filtered noise/oscillator node graphs — **no audio files**. Emitters
  (droplets, crickets, crackles) schedule one-shots with a 250 ms lookahead
  ticker. `TIMER_OPTIONS` + `FADE_SECONDS` (60 s fade-to-silence).
- `src/lib/scenes.ts` + `components/SceneCanvas.tsx` — procedural canvas
  atmospheres behind the player (shared vocabulary with Stillpoint).
- `src/lib/sessions.ts` — SleepSession records (soundscape, seconds played,
  target, completed): localStorage always, Supabase `sleep_sessions` when
  signed in; `loadSessions` merges remote + backfills unsynced locals.
- `src/lib/logs.ts` — SleepLog nightly quality ratings (1–5, one per night):
  localStorage + `sleep_logs` upsert on `(user_id, night)`.
- `src/lib/coaching.ts` — deterministic post-session coach (completion,
  late-night starts, streak, recent ratings).
- `src/lib/auth.tsx` — Supabase email magic link; `supabaseConfigured=false`
  keeps everything in guest mode.
- `src/routes/` — Landing, Auth, Session (setup→playing→done state machine),
  Home (picker + morning check-in), History, Account;
  `components/Shell.tsx` = tab shell.
- `supabase/schema.sql` — already applied to the shared project
  `yecqwsngdgtyruobaicd`; keep it as the source of truth.

## Rules

- Keep all timing derived from elapsed wall time (`Date.now()` vs
  `endsAt`) — never tick-counted counters, they drift.
- Sessions and logs must save with zero backend (guest mode) — Supabase is
  strictly additive.
- New soundscapes go in `sounds.ts` only; picker and routes pick them up.
- Audio must survive a backgrounded tab: AudioContext keeps running, but
  JS timers throttle — schedule any one-shot sound ahead via the lookahead
  ticker, not at fire time.
