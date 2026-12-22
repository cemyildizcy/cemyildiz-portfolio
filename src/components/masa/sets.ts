export type SetId = "exomind" | "rover" | "lobi" | "deprem" | "gundemai";

export interface MasaSet {
  id: SetId;
  slug: string;
  /** wall and table paint, also the page colour behind the text */
  paint: string;
  ink: string;
  letter: string;
}

/** Order on the table. ExoMind comes first because it is the project Cem works on now. */
export const SETS: MasaSet[] = [
  { id: "exomind", slug: "exomind", paint: "#1b2a78", ink: "#ffffff", letter: "#ffb52e" },
  { id: "rover", slug: "earendil-rover", paint: "#86c5ec", ink: "#0e1640", letter: "#ffffff" },
  { id: "lobi", slug: "lobi-6", paint: "#14693f", ink: "#ffffff", letter: "#f7eed8" },
  { id: "deprem", slug: "deprem-eews", paint: "#dbe2e6", ink: "#0e1640", letter: "#16181d" },
  { id: "gundemai", slug: "gundem-ai", paint: "#ff6f4d", ink: "#0e1640", letter: "#0e1640" },
];

export const SET_BY_SLUG = Object.fromEntries(SETS.map((s) => [s.slug, s])) as Record<string, MasaSet | undefined>;
