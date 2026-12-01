import { defineConfig, devices } from '@playwright/test';
import { apiURL, frontendURL } from './support/preview';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: frontendURL,
    headless: true,
    trace: 'on',
    screenshot: 'on',
    video: 'on',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      cwd: '..',
      command: 'mkdir -p e2e/.tmp && (test -x e2e/.tmp/backend-venv/bin/python || python3 -m venv e2e/.tmp/backend-venv) && (e2e/.tmp/backend-venv/bin/python -c "import fastapi, pydantic_settings, uvicorn" || e2e/.tmp/backend-venv/bin/python -m pip install -r backend/requirements.txt) && exec node e2e/support/api-supervisor.cjs',
      url: `${apiURL}/api/health`,
      reuseExistingServer: false,
      timeout: 180000,
    },
    {
      cwd: '../frontend',
      command: '(test -x node_modules/.bin/vite || npm ci --include=dev) && npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
      url: frontendURL,
      reuseExistingServer: false,
      timeout: 180000,
    },
  ],
});
