import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { SETS } from "@/components/masa/sets";
import { allProjects, getProject, studies, tableProjects, type Text } from "./projects";

const texts = (value: unknown): Text[] => {
  if (!value || typeof value !== "object") return [];
  if ("tr" in value && "en" in value && typeof (value as Text).tr === "string") return [value as Text];
  return Object.values(value).flatMap(texts);
};

describe("project catalog", () => {
  it("puts ExoMind first and keeps the table order in step with the 3D scene", () => {
    expect(tableProjects.map((p) => p.slug)).toEqual(SETS.map((s) => s.slug));
    expect(tableProjects[0].slug).toBe("exomind");
    expect(studies).toHaveLength(2);
  });

  it("resolves slugs and old short addresses, and drops retired projects", () => {
    expect(getProject("gundemai")?.slug).toBe("gundem-ai");
    expect(getProject("bike-demand")?.slug).toBe("bike-demand-temporal-ml");
    expect(getProject("wc2026-ai-simulator")).toBeUndefined();
    expect(getProject("sleepinfo")).toBeUndefined();
    const all = allProjects.flatMap((p) => [p.slug, ...(p.aliases ?? [])]);
    expect(new Set(all).size).toBe(all.length);
  });

  it("is complete in both languages and always states its limits", () => {
    for (const p of allProjects) {
      for (const x of texts(p)) {
        expect(x.tr.trim(), p.slug).not.toBe("");
        expect(x.en.trim(), p.slug).not.toBe("");
      }
      for (const list of [p.how, p.results]) expect(list.tr.length).toBe(list.en.length);
      expect(p.limits.tr.length).toBeGreaterThan(30);
      expect(p.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("only points at local media that exists", () => {
    for (const p of allProjects)
      for (const m of p.media)
        for (const src of [m.src, m.poster, m.captions?.tr, m.captions?.en])
          for (const lang of ["tr", "en"])
            if (src?.startsWith("/")) expect(fs.existsSync(`public${src.replace("{lang}", lang)}`), src).toBe(true);
    for (const s of SETS) for (const v of ["w", "t"]) expect(fs.existsSync(`public/masa/${s.id}-${v}.webp`)).toBe(true);
  });

  it("keeps unfinished work unfinished and private details out", () => {
    expect(getProject("nerede-yanildim")!.limits.tr).toMatch(/gerçek öğrencilerin/i);
    expect(getProject("earendil-rover")!.limits.tr).toMatch(/simülasyondan/);
    expect(getProject("gundem-ai")!.limits.tr).toMatch(/henüz mağazada değil/);
    expect(JSON.stringify(allProjects)).not.toMatch(/\/home\/|\/root\/|C:\\\\|\b\d{1,3}(?:\.\d{1,3}){3}\b|(?<!\d)2[.,]60(?!\d)|cogmem/i);
  });
});
