import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  webServer: {command: "npm run start -- --hostname localhost --port 3000", url: "http://localhost:3000", reuseExistingServer: true},
  use: {baseURL: "http://localhost:3000", channel: process.env.PLAYWRIGHT_CHANNEL, trace: "retain-on-failure", screenshot: "only-on-failure"},
  projects: [
    {name: "chromium", use: {...devices["Desktop Chrome"], launchOptions: { executablePath: "/usr/bin/google-chrome" }}},
    {name: "mobile", use: {...devices["Desktop Chrome"], viewport: {width:390, height:844}, isMobile:true, hasTouch:true, launchOptions: { executablePath: "/usr/bin/google-chrome" }}},
  ],
});
