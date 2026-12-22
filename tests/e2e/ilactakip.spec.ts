import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR =
  "C:/Users/Cem/.gemini/antigravity/brain/adc54f69-ed3a-4802-b5f0-de4fe9bb7105";

test.describe("cemyildiz.net/ilactakip", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.removeItem("ilactakip_local_v1");
      window.sessionStorage.removeItem("ilactakip_local_session_v1");
    });
  });

  test("PIN setup, lock/unlock, add supplement, take with timestamp, stock decrement & undo, theme parity", async ({
    page,
    browserName,
  }, testInfo) => {
    await page.goto("/ilactakip");

    // The public site header and footer must be absent on /ilactakip
    await expect(page.locator("header a", { hasText: "Cem Yıldız" })).toHaveCount(0);
    await expect(page.locator("footer")).toHaveCount(0);

    // First visit: 4-digit PIN setup (enter + confirm)
    await expect(page.getByRole("heading", { name: "4 Haneli PIN Oluştur" })).toBeVisible();
    for (const d of ["2", "5", "8", "0"]) {
      await page.getByTestId(`pin-key-${d}`).click();
    }
    await expect(page.getByRole("heading", { name: "PIN Kodunu Doğrula" })).toBeVisible();
    for (const d of ["2", "5", "8", "0"]) {
      await page.getByTestId(`pin-key-${d}`).click();
    }

    // Empty ledger state with generic supplement chips
    await expect(page.getByTestId("empty-ledger")).toBeVisible();
    await expect(page.getByTestId("empty-chip-omega-3")).toBeVisible();

    // Add Omega-3 via quick-add chip
    await page.getByTestId("empty-chip-omega-3").click();
    await expect(page.getByTestId("medication-drawer")).toBeVisible();
    await expect(page.getByTestId("med-name-input")).toHaveValue("Omega-3");
    await expect(page.getByTestId("med-stock-input")).toHaveValue("60");
    await page.getByTestId("med-save-btn").click();
    await expect(page.getByTestId("medication-drawer")).toBeHidden();

    // Add Magnezyum for night slot as well for a richer editorial view
    await page.getByTestId("add-medication-btn").click();
    await page.getByTestId("quick-chip-magnezyum").click();
    await page.getByTestId("med-save-btn").click();
    await expect(page.getByTestId("medication-drawer")).toBeHidden();

    // Verify morning slot shows Omega-3 with stock 60
    const morningSection = page.getByTestId("slot-section-morning");
    await expect(morningSection).toBeVisible();
    await expect(morningSection).toContainText("Omega-3");
    await expect(morningSection).toContainText("Kalan: 60");

    // Mark Omega-3 taken -> exact timestamp appears & stock decrements to 59
    const checkBtn = morningSection.locator("[data-testid^='dose-check-']").first();
    await checkBtn.click();
    await expect(morningSection).toContainText("'de alındı");
    await expect(morningSection).toContainText("Kalan: 59");
    await expect(page.getByTestId("daily-summary-ratio")).toContainText("1 / 2 alındı · %50");

    // Capture desktop full-window screenshots in Dark and Light themes
    if (testInfo.project.name === "chromium" && browserName === "chromium") {
      await page.setViewportSize({ width: 1280, height: 860 });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/ilactakip-dark.png`,
        fullPage: true,
      });

      await page.getByTestId("ilactakip-theme-toggle").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/ilactakip-light.png`,
        fullPage: true,
      });

      // Switch back to dark
      await page.getByTestId("ilactakip-theme-toggle").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    }

    // 1-tap undo restores stock to 60 and clears timestamp
    const undoBtn = morningSection.locator("[data-testid^='dose-undo-']").first();
    await undoBtn.click();
    await expect(morningSection).toContainText("Kalan: 60");
    await expect(morningSection).not.toContainText("'de alındı");

    // Lock and unlock with the PIN we set
    await page.getByTestId("lock-btn").click();
    await expect(page.getByRole("heading", { name: "4 Haneli PIN" })).toBeVisible();
    for (const d of ["2", "5", "8", "0"]) {
      await page.getByTestId(`pin-key-${d}`).click();
    }
    await expect(page.getByTestId("slot-section-morning")).toBeVisible();
  });

  test("mobile 375px layout has zero horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/ilactakip");

    for (const d of ["1", "2", "3", "4"]) {
      await page.getByTestId(`pin-key-${d}`).click();
    }
    for (const d of ["1", "2", "3", "4"]) {
      await page.getByTestId(`pin-key-${d}`).click();
    }

    await expect(page.getByTestId("empty-ledger")).toBeVisible();
    await page.getByTestId("empty-chip-omega-3").click();
    await page.getByTestId("med-save-btn").click();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
