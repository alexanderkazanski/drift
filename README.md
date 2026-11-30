# Drift

Sleep soundscapes that know when to stop. Six procedural soundscapes generated
live in your browser — no audio files, no loops, no subscriptions. Set a timer
and the sound fades to silence over a full minute while you drift off.

- **Soundscapes**: Rainfall, Night Tide, Night Forest, Deep Noise, Campfire,
  Night Wind — all synthesized via WebAudio, works offline.
- **Sleep timer**: 15 min → all night, with a 60-second fade-out.
- **Atmospheres**: procedural canvas scenes behind the player.
- **Sleep log**: one-tap morning check-ins rate each night; streaks, hours
  played, most-played sounds.
- **Coach**: deterministic post-session notes.
- **Accounts**: optional magic-link sign-in (Supabase); syncs across devices.
  Guest mode is fully functional — sessions save locally.

## Dev

```bash
bun install   # or npm install
bun dev
```

`bun run build` = `tsc -b && vite build`. SPA rewrites live in `vercel.json`.

Optional sync: set `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`
(see `.env.example`). Schema is `supabase/schema.sql`.
