# Same AI. Different results. (the talk)

The presentation for the English class, as a web app. The slides run on the projector, and the audience's phones follow along live: polls, testing the NettoPL apps, rating them, and a quiz.

Live: https://vetrox2.github.io/vibe-talk/

| Address | Who | What |
|---|---|---|
| `/vibe-talk/` | audience (QR on slide 1) | phone view |
| `/vibe-talk/present` (or `/vibe-talk/#/present`) | presenter, projector | slides |
| `/vibe-talk/notes` (or `/vibe-talk/#/notes`) | presenter, laptop screen | speaker notes, timer, next slide |

## Presenting
1. Open `#/present` on the projector and enter the presenter PIN (only the presenter can change what phones show).
2. Press **N** to open the notes window, then **F** for fullscreen on the projector.
3. Before the talk, press **Shift+R** to delete test votes, answers and players.

Keys: → / space / clicker = next · ← back · F fullscreen · N notes · B black screen · K play/pause video · Home / End.

Without internet the slides still work: choose "Continue without phones" in the PIN dialog.

## How it works
- Vite + React + TypeScript, animations with Motion, deployed to GitHub Pages by `.github/workflows/pages.yml`.
- Supabase project `vibe-talk`: `session_state` (one row: which panel phones show), `votes`, `quiz_answers`, `players`. Phones read through Realtime with a slow poll as backup. Only the PIN-checked `set_state` function can change the state.
- Slides and speaker notes: `src/slides/deck.tsx`. Quiz questions: `src/quiz.ts`.

## Develop
```
npm install
npm run dev
npm test
```
- Avatars: Microsoft Fluent Emoji (MIT license), on coloured circles.
