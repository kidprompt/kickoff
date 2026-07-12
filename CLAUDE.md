@../instruction/CLAUDE.md

# kickoff

## Notes specific to this project

- A React (Vite + `@cloudflare/vite-plugin`) dress-up fashion game, "Style Showdown", deployed as a Cloudflare Worker serving static assets (no backend/API, no `main` entry point in `wrangler.jsonc`).
- All game logic lives in `src/App.jsx`: a turn-based (not real-time) game — each round announces a theme (one of 6 "vibes"), the player picks one item per category (hair/top/bottom/shoes/accessory) via `useState`, then 3 bots with distinct picking strategies (`trend`/`harmony`/`chaos`) generate outfits and everyone is scored. No canvas/game loop; the paper-doll avatar is plain SVG (`AvatarDoll`) built from the selected items' colors/emoji.
- Scoring (`scoreOutfit`): base points per item + a bonus per item matching the round's theme vibe + a "coordinated look" bonus when 3+ items share a palette (palette is derived from each item's vibe via `PALETTE_BY_VIBE`) + a small random "judge's flair".
- Best of 3 rounds; most round wins takes the game (ties broken by cumulative score).
- `npm run dev` — local dev via Vite, Cloudflare-runtime-aware through the plugin.
- `npm run deploy` — builds (`vite build`) then `wrangler deploy`s the static assets.
