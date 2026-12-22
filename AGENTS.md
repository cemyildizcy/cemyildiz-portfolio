<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portfolio protocol
- Read `PRODUCT.md` and `DESIGN.md` before edits. The 3D models are explained in `art/masa/README.md`.
- Table order lives in `src/components/masa/sets.ts` and must match `tableProjects` in `src/data/projects.ts`.
- Every project states Cem's part, AI's part and its limits. Never invent claims.
- Before finishing: `npm run lint`, `npm test`, `npm run build`, `npx playwright test`.
- Pushing to `master` publishes to cemyildiz.net.
