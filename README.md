# cemyildiz.net

Portfolio of Cem Yıldız, Mathematics and Computer Science student at Eskişehir Osmangazi University.

Every project is a real object on one long table: a glass lamp for ExoMind, the team's rover, a notebook corrected in red for Nerede yanıldım?, a seismograph for Dipses, drawing a real recording, and a phone running GündemAI. Scrolling opens one painted set after another.

Next.js 16, React 19, TypeScript and Three.js. Models are made in Blender.

```bash
npm ci
npm run dev
```

## Where things are

| Path | What |
| --- | --- |
| `src/data/projects.ts` | project texts, Turkish and English |
| `src/components/masa/` | the 3D table: order and colours in `sets.ts`, scene in `scene.ts` |
| `src/components/site/` | pages |
| `content/blog`, `content/updates.json` | articles and work log |
| `art/masa/` | Blender scripts and data sources of the scene |
| `art/cv/build.mjs` | text and layout of both CV PDFs |
| `src/app/(portfolio)` | two standalone tools with their own layout |

## Checks

```bash
npm run lint && npm test && npm run build
npx playwright test
```

`DESIGN.md` has the visual rules, `PRODUCT.md` the content rules.
