import { describe, expect, it } from "vitest";
import { allProjects, archiveProjects, getProject, primaryProjects, projects } from "./projects";

describe("project catalog", () => {
  it("contains the 7 verified primary projects and 2 archive cases", () => {
    expect(projects).toBe(primaryProjects);
    expect(primaryProjects.map((p) => p.slug)).toEqual([
      "earendil-rover",
      "gundem-ai",
      "apex-agent",
      "deprem-eews",
      "verba",
      "bike-demand-temporal-ml",
      "fashion-mnist-numpy-capacity",
    ]);
    expect(archiveProjects.map((p) => p.slug)).toEqual([
      "wc2026-ai-simulator",
      "sleepinfo",
    ]);
    expect(allProjects).toHaveLength(9);
  });

  it("resolves canonical slugs and short aliases", () => {
    expect(getProject("gundemai")?.slug).toBe("gundem-ai");
    expect(getProject("bike-demand")?.slug).toBe("bike-demand-temporal-ml");
    expect(getProject("fashion-mnist")?.slug).toBe("fashion-mnist-numpy-capacity");
    expect(getProject("missing")).toBeUndefined();
  });

  it("enforces bilingual TR/EN metadata, evidence, trade-offs, and honest limits", () => {
    for (const project of allProjects) {
      expect(project.title.tr).toBeTruthy();
      expect(project.title.en).toBeTruthy();
      expect(project.short.tr).toBeTruthy();
      expect(project.short.en).toBeTruthy();
      expect(project.evidence.tr.length).toBeGreaterThan(0);
      expect(project.evidence.en.length).toBeGreaterThan(0);
      expect(project.contribution.tr.length).toBeGreaterThan(0);
      expect(project.contribution.en.length).toBeGreaterThan(0);
      expect(project.tradeoffs.length).toBeGreaterThan(0);
      expect(project.limits.tr).toBeTruthy();
      expect(project.limits.en).toBeTruthy();
      expect(project.caseHref).toBe(`/work/${project.slug}`);
      expect(getProject(project.slug)).toBe(project);
    }
  });

  it("records verified metrics for Earendil Rover, GündemAI, Apex Agent, Deprem EEWS, VERBA, Bike Demand, and Fashion-MNIST", () => {
    const rover = getProject("earendil-rover");
    expect(rover?.featured).toBe(true);
    expect(rover?.evidence.tr.join(" ")).toContain("200.0/200.0");
    expect(rover?.evidence.tr.join(" ")).toContain("95/95");
    expect(rover?.limits.tr).toMatch(/saha donanım testi/i);

    const gundem = getProject("gundem-ai");
    expect(gundem?.featured).toBe(true);
    expect(gundem?.image?.src).toBe("/images/projects/gundemai/bugunun-gundemi.png");
    expect(gundem?.links.map((l) => l.href)).toEqual([
      "https://play.google.com/store/apps/details?id=com.gundemai.app",
      "https://gundemai.web.app",
    ]);

    const apex = getProject("apex-agent");
    expect(apex?.evidence.tr.join(" ")).toContain("259");
    expect(apex?.evidence.tr.join(" ")).toContain("<= 250");

    const eews = getProject("deprem-eews");
    expect(eews?.evidence.tr.join(" ")).toContain("IU.ANTO");
    expect(eews?.evidence.tr.join(" ")).toContain("53 blok");
    expect(eews?.evidence.tr.join(" ")).toContain("Uyari_Kodu (0/1/2)");

    const verba = getProject("verba");
    expect(verba?.evidence.tr.join(" ")).toContain("375");
    expect(verba?.evidence.tr.join(" ")).toContain("51 günlük");
    expect(verba?.evidence.tr.join(" ")).toContain("FSRS v4.5");
    expect(verba?.evidence.tr.join(" ")).toContain("v4.0.0");
    expect(JSON.stringify(verba)).not.toMatch(/4\.619|4,619|ÖSYM|YDS|YÖKDİL/);

    const bike = getProject("bike-demand-temporal-ml");
    expect(bike?.image?.src).toBe("/images/projects/bike-demand/temporal-test-mae.svg");
    expect(bike?.evidence.tr.join(" ")).toContain("MAE 77.79");
    expect(bike?.evidence.tr.join(" ")).toContain("103.54");

    const fashionMnist = getProject("fashion-mnist-numpy-capacity");
    expect(fashionMnist?.image?.src).toBe("/images/projects/fashion-mnist/clean-test-accuracy.svg");
    expect(fashionMnist?.evidence.tr.join(" ")).toContain("%87.03");
    expect(fashionMnist?.evidence.tr.join(" ")).toContain("0.8692");
    expect(fashionMnist?.evidence.tr.join(" ")).toContain("%83.56");
  });

  it("respects privacy and honesty guardrails (no agent theater, IPs, paths, or GPA)", () => {
    const serialized = JSON.stringify(allProjects);
    expect(serialized).not.toMatch(/orchestration|Nolan|Marcus|Liam|Felix|Ethan/i);
    expect(serialized).not.toMatch(/\/home\/|\/root\/|109\.236\.|(?<!\d)2[.,]60(?!\d)|fluent english/i);
    expect(serialized).not.toContain("wc2026-ai-simulator.streamlit.app");
  });
});
