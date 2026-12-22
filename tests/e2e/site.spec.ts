import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SETS = ["exomind", "earendil-rover", "nerede-yanildim", "dipses", "gundem-ai"];
const PAGES = ["/", ...SETS.map((s) => `/work/${s}`), "/work/bike-demand-temporal-ml", "/work/fashion-mnist-numpy-capacity", "/work/portfolio-yenileme", "/blog", "/blog/makine-ogrenmesinde-veri-sizintisi", "/updates", "/updates/exomind-v105-karar-degisimi"];

const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test.describe("without the 3D scene", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const path of PAGES) {
    test(`${path} is accessible, complete and does not overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await noOverflow(page);
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("keeps the stills and every project readable", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(800);
    await expect(page.locator(".home")).not.toHaveAttribute("data-live");
    for (const s of SETS) await expect(page.locator(`#${s} h2`)).toBeVisible();
  });
});

test("the 3D table comes alive and opens each set in turn", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".home[data-live]")).toBeVisible({ timeout: 25_000 });
  for (const s of SETS) {
    await page.evaluate((id) => {
      document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, document.getElementById(id)!.offsetTop + innerHeight * 0.3);
    }, s);
    await expect(page.locator(`#${s}`)).toHaveAttribute("data-on", "");
    await expect(page.locator(".set[data-on]")).toHaveCount(1);
  }
});

test("English applies everywhere and is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("#exomind .state")).toHaveText("What I'm working on now");
  await page.goto("/work/nerede-yanildim");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".state")).toHaveText("Live, the first two courses are ready");
});

test("each language links its own CV", async ({ page, request }) => {
  await page.goto("/");
  const cv = page.locator("#iletisim a[href$='.pdf']");
  await expect(cv).toHaveAttribute("href", "/documents/Cem_Yildiz_CV_TR.pdf");
  await page.getByRole("button", { name: "English" }).click();
  await expect(cv).toHaveAttribute("href", "/documents/Cem_Yildiz_CV.pdf");
  for (const f of ["Cem_Yildiz_CV", "Cem_Yildiz_CV_TR"]) expect((await request.get(`/documents/${f}.pdf`)).headers()["content-type"]).toBe("application/pdf");
});

test("the ExoMind film opens and closes", async ({ page }) => {
  await page.goto("/#exomind");
  await page.getByRole("button", { name: "Filmi izle" }).click();
  await expect(page.locator("dialog.film video")).toBeVisible();
  await page.getByRole("button", { name: "Kapat" }).click();
  await expect(page.locator("dialog.film")).not.toBeVisible();
});

test("old addresses still lead somewhere useful", async ({ request, page }) => {
  for (const [from, to] of [["/os", "https://www.exomind.tr/"], ["/os.md", "https://www.exomind.tr/kurulum.md"], ["/work/sleepinfo", "/"], ["/work/lobi-6", "/"], ["/work/wc2026-ai-simulator", "/"], ["/work/gundemai", "/work/gundem-ai"], ["/work/deprem-eews", "/work/dipses"]]) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(308);
    expect(r.headers().location.replace(/^http:\/\/localhost:\d+/, ""), from).toBe(to);
  }
  const missing = await page.goto("/updates/not-a-published-project");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bu sayfa yok.");
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map).toContain("/work/exomind");
  expect(map).not.toContain("sleepinfo");
});
