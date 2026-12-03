import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const allWorkRoutes = [
  "earendil-rover",
  "gundem-ai",
  "deprem-eews",
  "bike-demand-temporal-ml",
  "fashion-mnist-numpy-capacity",
  "wc2026-ai-simulator",
  "sleepinfo",
];

test("ana sayfa Cem'i dürüst konumlandırma, Telemetry-Grade başlık ve 5 doğrulanmış projeyle sunar", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Merakı/i);
  await expect(page.getByText(/ESOGÜ Matematik ve Bilgisayar Bilimleri 3\. sınıf öğrencisi/i)).toBeVisible();
  await expect(page.getByText(/IEEE ESTÜ Earendil Rover Team/i).first()).toBeVisible();

  for (const slug of [
    "earendil-rover",
    "gundem-ai",
    "deprem-eews",
    "bike-demand-temporal-ml",
    "fashion-mnist-numpy-capacity",
  ]) {
    await expect(page.getByTestId(`project-card-${slug}`)).toBeVisible();
  }

  await expect(page.getByTestId("project-card-verba")).toHaveCount(0);
  await expect(page.getByTestId("project-card-apex-agent")).toHaveCount(0);
  await expect(page.locator('[data-filter="ai-agents"]')).toHaveCount(0);

  // Privacy & honesty red lines
  const bodyText = await page.locator("body").innerText();
  expect(bodyText).not.toMatch(/2\.60|fluent english|advanced english|Nolan|Marcus|Liam|Felix|Ethan|VERBA|Apex Agent/i);
});

test("tema (Light/Dark) ve dil (TR/EN) geçişi anlık çalışır ve kalıcıdır", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");

  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  // Light theme must also pass Axe with 0 violations
  const lightAxe = await new AxeBuilder({ page }).analyze();
  expect(lightAxe.violations).toEqual([]);

  await page.getByTestId("lang-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/verifiable/i);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("URL senkronlu kategori filtreleri ve slayt-over vaka çekmecesi çalışır", async ({ page }) => {
  await page.goto("/?filter=robotics-sim");
  await expect(page.getByTestId("project-card-earendil-rover")).toBeVisible();
  await expect(page.getByTestId("project-card-gundem-ai")).toHaveCount(0);

  await page.locator('[data-filter="all"]').click();
  await expect(page.getByTestId("project-card-gundem-ai")).toBeVisible();

  await page.getByTestId("open-drawer-earendil-rover").click();
  const drawer = page.getByTestId("project-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText("200.0/200");
  expect(page.url()).toContain("project=earendil-rover");

  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  expect(page.url()).not.toContain("project=earendil-rover");
});

test("Craft & Lab PID simülatörü ve FSRS unutma eğrisi etkileşimli olarak güncellenir", async ({
  page,
}) => {
  await page.goto("/");
  const pidLab = page.getByTestId("lab-pid");
  await pidLab.scrollIntoViewIfNeeded();
  const beforeOvershoot = await page.getByTestId("pid-overshoot").innerText();
  expect(beforeOvershoot).toBe("0.0%");
  await pidLab.getByRole("button", { name: "Underdamped" }).click();
  const afterOvershoot = await page.getByTestId("pid-overshoot").innerText();
  expect(afterOvershoot).not.toBe(beforeOvershoot);

  const fsrsLab = page.getByTestId("lab-fsrs");
  await fsrsLab.scrollIntoViewIfNeeded();
  const beforeDay = await page.getByTestId("fsrs-optimal-day").innerText();
  await fsrsLab.getByRole("button", { name: /S = 30/i }).click();
  const afterDay = await page.getByTestId("fsrs-optimal-day").innerText();
  expect(afterDay).not.toBe(beforeDay);
});

test("Global ⌘K Komut Paleti klavye ve arama ile çalışır", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("cmd-palette-trigger").click();
  const palette = page.getByTestId("command-palette");
  await expect(palette).toBeVisible();

  const search = palette.getByRole("textbox");
  await search.fill("GündemAI");
  await expect(palette.getByRole("option", { name: /GündemAI/i })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("project-drawer")).toBeVisible();
  await expect(page.getByTestId("project-drawer")).toContainText("GündemAI");
});

test("/llms.txt yayında ve mahremiyet sınırlarına uygundur", async ({ request }) => {
  const res = await request.get("/llms.txt");
  expect(res.ok()).toBeTruthy();
  const text = await res.text();
  expect(text).toContain("Cem Yıldız");
  expect(text).toContain("Earendil Rover");
  expect(text).not.toMatch(/\/home\/|109\.236\.|2\.60|api_key|verba|apex-agent/i);
});

for (const slug of allWorkRoutes) {
  test(`${slug} vaka sayfası taşma ve Axe ihlali olmadan açılır`, async ({ page }) => {
    await page.goto(`/work/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Problem" })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("404 Türkçe açıklama ve dönüş bağlantısı sunar", async ({ page }) => {
  await page.goto("/olmayan-sayfa");
  await expect(page.getByRole("heading", { name: "Bu sayfa bulunamadı." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ana sayfaya dön" })).toBeVisible();
});

test("sitemap tüm proje, güncelleme ve blog rotalarını içerir", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const body = await response.text();
  for (const slug of allWorkRoutes) expect(body).toContain(`/work/${slug}`);
  expect(body).not.toContain("/ai-inceleme-masasi");
  expect(body).not.toContain("/work/verba");
  expect(body).not.toContain("/work/apex-agent");
});

test("blog sayfası gerçek yazı sayısını gösterir ve yazılar Axe denetiminden geçer", async ({
  page,
  request,
}) => {
  await page.goto("/blog");
  const axeResults = await new AxeBuilder({ page }).analyze();
  expect(axeResults.violations).toEqual([]);
  await expect(page.getByRole("heading", { name: "Seçilmiş yazılar" })).toBeVisible();
  await expect(page.getByText(/5 temel teknik konu/i)).toBeVisible();

  const article = page.getByRole("link", { name: /Makine Öğrenmesinde Veri Sızıntısı/ });
  await expect(article).toBeVisible();
  await article.click();
  await expect(page.getByText("Problem: model hangi bilgiyi ne zaman bilebilir?")).toBeVisible();

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/blog/makine-ogrenmesinde-veri-sizintisi");
});

test("cross-validation yazısı kod, tablo ve kaynak bağlantılarını biçimli gösterir", async ({
  page,
}) => {
  await page.goto("/blog/cross-validation-stratejisi-nasil-secilir");
  await expect(
    page.getByRole("heading", { name: "Cross-validation stratejisi nasıl seçilir?" }),
  ).toBeVisible();
  await expect(page.locator("pre code.language-python")).toHaveCount(7);
  await expect(page.locator("pre code").first()).toContainText("results = cross_validate(\n    model,");
  await expect(page.locator("table")).toHaveCount(1);
  await expect(page.locator("table tbody tr")).toHaveCount(5);
  const source = page.getByRole("link", { name: "scikit-learn: Cross-validation" });
  await expect(source).toHaveAttribute(
    "href",
    "https://scikit-learn.org/stable/modules/cross_validation.html",
  );
  await expect(source).toHaveAttribute("rel", "noopener noreferrer");
});

test("ana sayfada erişilebilirlik ihlali veya yatay taşma yoktur", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 844 },
]) {
  test(`ana sayfa ${viewport.width}px genişlikte taşmaz ve gerçek görselleri yükler`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth === document.documentElement.clientWidth,
      ),
    ).toBe(true);
    const images = page.locator("main img");
    for (let index = 0; index < (await images.count()); index += 1) {
      const image = images.nth(index);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();
      const source = await image.getAttribute("src");
      await expect
        .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth), {
          message: `Image failed to load: ${source}`,
        })
        .toBeGreaterThan(0);
    }
  });
}

test("ana sayfa azaltılmış hareket tercihinde animasyon ve yumuşak kaydırma kullanmaz", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(
    await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
  ).toBe("auto");
});

test("sayfa 200% yakınlaştırmada (zoom reflow) yatay taşma yapmaz", async ({ page, context }) => {
  await page.goto("/");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  const homeMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(homeMetrics.scrollWidth).toBe(homeMetrics.clientWidth);

  await page.goto("/work/earendil-rover");
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  const subMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(subMetrics.scrollWidth).toBe(subMetrics.clientWidth);
});

test("skip link boşta gizlidir ve odaklandığında görünür", async ({ page }) => {
  await page.goto("/");
  const skip = page.locator(".skip");

  const idleBox = await skip.boundingBox();
  expect(idleBox ? idleBox.y + idleBox.height <= 0 : true).toBe(true);

  await skip.focus();
  const focusedBox = await skip.boundingBox();
  expect(focusedBox).toBeTruthy();
  if (focusedBox) {
    expect(focusedBox.y).toBeGreaterThanOrEqual(0);
  }
});

const allBlogSlugs = [
  "cross-validation-stratejisi-nasil-secilir",
  "siniflandirici-kalibrasyonu-predict-proba-guvenilirligi",
  "makine-ogrenmesinde-veri-sizintisi",
  "ml-projelerinde-metrik-secimi",
  "overfitting-nedir-nasil-onlenir",
];

for (const slug of allBlogSlugs) {
  test(`blog yazısı ${slug} Axe denetiminden 0 ihlalle geçer`, async ({ page }) => {
    await page.goto(`/blog/${slug}`);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("/os sayfası çift dilli çalışır, taşmaz ve Axe denetiminden geçer", async ({ page }) => {
  await page.goto("/os");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/ikinci beyin/i);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await page.getByTestId("lang-toggle").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/second brain/i);
});

test("kaldırılan /ai-inceleme-masasi bağlantıları ana sayfa ve footer'da yoktur", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('a[href="/ai-inceleme-masasi"]')).toHaveCount(0);
});
