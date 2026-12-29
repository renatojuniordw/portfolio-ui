import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de navegador contra o build de produção, servido pelo servidor
 * standalone (o mesmo modo do Dockerfile, já que next.config usa
 * `output: "standalone"`).
 *
 * - `npm run test:e2e` gera o build e sobe o servidor na porta E2E_PORT.
 *   Com E2E_SKIP_BUILD=1 reaproveita um `.next` já gerado.
 * - Projetos padrão bloqueiam service workers; o projeto "offline" os permite
 *   e roda só os testes marcados com @offline.
 * - Firefox e WebKit rodam apenas os testes marcados com @smoke.
 */
const PORT = Number(process.env.E2E_PORT ?? 3210);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const build = process.env.E2E_SKIP_BUILD ? "" : "npm run build && ";
// O hub (cortex) é substituído por um mock com snapshot, para o e2e rodar igual local e no CI.
// Atualize o snapshot com `node scripts/record-hub-fixture.mjs` (HUB_API_URL do hub real).
const HUB_PORT = Number(process.env.E2E_HUB_PORT ?? 11099);
const HUB_URL = `http://127.0.0.1:${HUB_PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  outputDir: "test-results",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    serviceWorkers: "block",
    reducedMotion: "reduce",
    locale: "pt-BR",
  },
  webServer: [
    {
      command: "node tests/e2e/mock-hub/server.mjs",
      env: { MOCK_HUB_PORT: String(HUB_PORT) },
      url: `${HUB_URL}/health`,
      timeout: 30_000,
      reuseExistingServer: false,
    },
    {
      // O build também lê o hub (generateStaticParams), então o env vale para build e servidor.
      command: `${build}npm run start:standalone`,
      env: { PORT: String(PORT), HOSTNAME: "127.0.0.1", HUB_API_URL: HUB_URL, HUB_TIMEOUT_MS: "5000" },
      url: BASE_URL,
      timeout: 240_000,
      // Nunca reaproveita um servidor já aberto na porta: ele pode servir um
      // build antigo. Use outra E2E_PORT se a porta estiver ocupada.
      reuseExistingServer: false,
    },
  ],
  projects: [
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      grepInvert: /@offline/,
    },
    {
      name: "chromium-mobile",
      use: { ...devices["Pixel 7"] },
      grepInvert: /@offline|@desktop-only/,
    },
    {
      name: "firefox-smoke",
      use: { ...devices["Desktop Firefox"] },
      grep: /@smoke/,
    },
    {
      name: "webkit-smoke",
      use: { ...devices["Desktop Safari"] },
      grep: /@smoke/,
    },
    {
      name: "offline",
      use: { ...devices["Desktop Chrome"], serviceWorkers: "allow" },
      grep: /@offline/,
    },
  ],
});
