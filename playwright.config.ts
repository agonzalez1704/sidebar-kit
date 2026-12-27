import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  workers: 4,
  timeout: 15_000,
  expect: { timeout: 3_000 },
  reporter: "line",
  use: { baseURL: "http://localhost:4179", viewport: { width: 1200, height: 800 } },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1200, height: 800 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1200, height: 800 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1200, height: 800 } } },
  ],
  // Playwright starts this server and stops it when the run ends.
  webServer: { command: "pnpm vite build demo && pnpm vite preview demo --port 4179 --strictPort", port: 4179 },
});
