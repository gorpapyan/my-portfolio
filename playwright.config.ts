import { defineConfig } from '@playwright/test';

const preview = process.env.PW_PREVIEW === '1';
const browserName = process.env.PW_BROWSER === 'webkit' ? 'webkit' : 'chromium';
const port = preview ? 4193 : 5174;
const origin = 'http://localhost:' + port;

export default defineConfig({
  testDir: 'tests',
  outputDir: 'node_modules/.cache/portfolio-tests',
  forbidOnly: !!process.env.CI,
  workers: 2,
  webServer: {
    command: 'npm run ' + (preview ? 'preview' : 'dev') + ' -- --port ' + port + ' --strictPort --base /my-portfolio/',
    url: origin + '/my-portfolio/',
    reuseExistingServer: !preview && !process.env.CI,
  },
  use: {
    baseURL: origin,
    viewport: { width: 1280, height: 720 },
    browserName,
    launchOptions: browserName === 'chromium' ? {
      executablePath: process.env.PW_CHROMIUM_PATH,
      args: ['--enable-unsafe-swiftshader'],
    } : undefined,
  },
});
