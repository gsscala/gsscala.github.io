# gsscala.com project rules

- Leave `public/cv.pdf` unstaged unless explicitly asked to commit it.
- Never publish a phone number on the site or in generated files (`llms.txt`, JSON-LD).
- Pin locale formatting (`toLocaleString("en-US")`) and round computed SVG coordinates with `round2` from `src/lib/math.ts` so Node (V8) and iOS WebKit (JavaScriptCore) hydrate identically.
- Keep the background network lightweight: single `position: fixed` canvas, decoupled `src/lib/signedNetwork/` modules (`torus.ts`, `simulation.ts`, `renderer.ts`), pre-allocated color palettes, and no `feTurbulence` or `backdrop-blur` composited over the live canvas. Avoid per-frame DOM reads and layout reads inside scroll handlers.
- Verify changes with `npm run lint && npm run build`.

## Engineering and Git

- Follow established engineering best practices and the repo's conventions on every change. Reuse existing code, keep interfaces small, and give each responsibility a clear owner.
- Apply the `code-refactor` skill when restructuring code. Fix the source of repeated problems, consolidate duplicated logic, and preserve existing behavior unless the task calls for a change. Verify the affected behavior as you go.
- Make atomic commits. Each commit must contain one coherent change and leave the repo in a working state. Keep unrelated edits in separate commits.
- Push completed commits to `origin` after verification. Follow the repo's privacy rules when pushing to a branch that deploys the site.
