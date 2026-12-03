import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const SYSTEM_CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function shouldUseSystemChrome(): boolean {
  if (process.env.PW_USE_CHROME === '1') {
    return true;
  }
  const cacheDir = process.env.PLAYWRIGHT_BROWSERS_PATH || `${process.env.LOCALAPPDATA ?? ''}\\ms-playwright`;
  let hasChromium = false;
  if (cacheDir && fs.existsSync(cacheDir)) {
    try {
      hasChromium = fs.readdirSync(cacheDir).some((entry) => entry.startsWith('chromium'));
    } catch {
      hasChromium = false;
    }
  }
  return !hasChromium && fs.existsSync(SYSTEM_CHROME_PATH);
}

const useSystemChrome = shouldUseSystemChrome();

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    launchOptions: {
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
      ],
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(useSystemChrome ? { channel: 'chrome' as const } : {}),
      },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
