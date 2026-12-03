import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const chromePath = [
  "/usr/bin/google-chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => fs.existsSync(p));

const launchOptions = chromePath ? { executablePath: chromePath } : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  webServer: {command: "npm run start -- --hostname localhost --port 3000", url: "http://localhost:3000", reuseExistingServer: true},
  use: {baseURL: "http://localhost:3000", channel: process.env.PLAYWRIGHT_CHANNEL, trace: "retain-on-failure", screenshot: "only-on-failure"},
  projects: [
    {name: "chromium", use: {...devices["Desktop Chrome"], ...(launchOptions ? { launchOptions } : {})}},
    {name: "mobile", use: {...devices["Desktop Chrome"], viewport: {width:390, height:844}, isMobile:true, hasTouch:true, ...(launchOptions ? { launchOptions } : {})}},
  ],
});
