@../instruction/CLAUDE.md

# kickoff

## Notes specific to this project

- A React (Vite + `@cloudflare/vite-plugin`) 2-player soccer match, deployed as a Cloudflare Worker serving static assets (no backend/API, no `main` entry point in `wrangler.jsonc`).
- All game logic lives in `src/App.jsx`: a `<canvas>` game loop (`requestAnimationFrame`) with simple circle-collision physics — no physics library. Player/ball positions live in `useRef`, not `useState`, so the 60fps loop doesn't trigger React re-renders; score/winner use `useState` since those only change on goals.
- Controls: Player 1 (red) is WASD, Player 2 (blue) is arrow keys. Kicking is just running into the ball — no separate kick button.
- `npm run dev` — local dev via Vite, Cloudflare-runtime-aware through the plugin.
- `npm run deploy` — builds (`vite build`) then `wrangler deploy`s the static assets.
