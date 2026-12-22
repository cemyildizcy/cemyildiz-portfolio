# The table

Source of the 3D scene on the home page. The site only needs the results in `public/masa`; rerun these scripts to change a model.

| File | Makes |
| --- | --- |
| `build.py` | the five objects and the letters, as `masa_raw.glb` (Blender 4.5) |
| `ao.py` | the baked contact shadow under each object |
| `tex.py` | tile faces, newspaper and app screen textures |
| `seismogram.py` | `anto.json` from a miniSEED file |

```bash
blender -b --factory-startup -P build.py -- <work dir>   # needs mona.ttf there: Mona Sans, wght 800, wdth 112, overlaps removed
npx @gltf-transform/cli meshopt <work dir>/masa_raw.glb public/masa/masa.glb --level high
blender -b -P ao.py -- <work dir>
```

Node names (`lamp_plasma`, `wheel_rf`, `drum_paper`, `face_M4`, `L0` to `L8`) are used by `src/components/masa/scene.ts`.

## Real data in the scene

- Seismogram: IU.ANTO.00.BHZ, 2023-02-06 01:17:00 to 01:32:00 UTC, EarthScope FDSN dataselect service, reduced to 10 samples a second.
- Tiles: Codex's final hand in LOBİ 6 episode one.
- Phone: the published GündemAI app, August 2026.
- Rover: modelled after the team's vehicle in `public/rover`.

The `*-w.webp` (16:9) and `*-t.webp` (portrait) stills are screenshots of the same scene. They are shown before the scene loads, without WebGL and with reduced motion, so retake them after a visible change.
