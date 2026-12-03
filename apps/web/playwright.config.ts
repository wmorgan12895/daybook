import { defineConfig } from "@playwright/test";

/** Runs inside the Playwright image that `just verify` starts, against the container it boots. */
export default defineConfig({
  testDir: "e2e",
  outputDir: "../../.verify/playwright",
  snapshotPathTemplate: "{testDir}/screenshots/{arg}{ext}",
  fullyParallel: false,
  workers: 1,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: "../../.verify/playwright.json" }]],
  expect: { toHaveScreenshot: { animations: "disabled", caret: "hide" } },
  use: {
    baseURL: "http://daybook-verify:8080",
    browserName: "chromium",
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    locale: "en-US",
    timezoneId: "America/New_York",
    trace: "retain-on-failure",
  },
});
