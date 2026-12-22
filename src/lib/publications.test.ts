import { describe, expect, it } from "vitest";
import { getPublication, getPublications } from "./publications";

describe("public portfolio publications", () => {
  it("loads only the public projection, newest first, with stable IDs", () => {
    const entries = getPublications();
    expect(entries.length).toBeGreaterThan(0);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    expect(entries.map((entry) => entry.date)).toEqual(entries.map((entry) => entry.date).sort().reverse());
    expect(JSON.stringify(entries)).not.toMatch(/\/home\/|109\.236\.|source_ref|sha256|api_key/i);
  });
  it("resolves stable IDs and refuses anything else", () => {
    expect(getPublication("portfolio-yenileme")?.type).toBe("project");
    expect(getPublication("../private")).toBeUndefined();
  });
});
