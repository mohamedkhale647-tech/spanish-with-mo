// Dev-only E2E against local static server (synthetic, no prod data/auth).
import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testIgnore: "**/fsrs-*",
  timeout: 30000,
  workers: 1,
  reporter: [["json", { outputFile: "docs/evidence/toolchain-20261230/playwright.json" }], ["list"]],
  use: {
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
    baseURL: "http://127.0.0.1:4173",
    trace: "off",
  },
  webServer: {
    command: "node tools/toolchain-server.mjs",
    url: "http://127.0.0.1:4173/",
    reuseExistingServer: false,
    timeout: 15000,
  },
  projects: [
    { name: "mobile-390", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop-1440", use: { viewport: { width: 1440, height: 900 } } },
  ],
});
