# Design: the table

One idea: every project is a real object on a table. Five painted sets stand side by side, Cem's name hangs above them in 3D letters, and scrolling opens one set after another until it fills the screen.

## Colour

Colour belongs to the projects. Paint, text and letter colours are defined once, in `src/components/masa/sets.ts`.

| Set | Paint | Text |
| --- | --- | --- |
| ExoMind | `#1b2a78` | white |
| Earendil Rover | `#86c5ec` | navy |
| Nerede yanıldım? | `#f5b82a` | navy |
| Deprem | `#dbe2e6` | navy |
| GündemAI | `#ff6f4d` | navy |

Everything else is navy `#0e1640` on white. Yellow `#f5bd1f` is for contact and the smaller studies.

## Type

Mona Sans only. Headings: weight 800, width 112%. Text: weight 450, width 100%. Sentence case everywhere.

## Rules

- An object must show something true about its project (real recording, real mistake, real screen).
- Motion answers scrolling, the pointer or a tap. Only the lamp, the drum and the red pen move on their own.
- Reduced motion, save-data and missing WebGL get stills of the same scene. Text never depends on the canvas.
- Every project page has the same order: why, how, what came out, what it can't do, Cem's part, AI's part.
- No gradients as decoration, blurred glass, card grids, badges, skill bars, small caps labels or arrows on links.
- The most current project stands first on the table.
