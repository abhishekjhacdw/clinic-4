import { execFile } from 'node:child_process';
import { expect, test, type APIResponse } from '@playwright/test';
import { foundationSeed } from '../../support/foundation-seed';
import { apiIsListening, apiURL, backendPython, setApiRunning, workspace } from '../../support/preview';

const { environment } = foundationSeed('FAC-001');
const tag = ['@FEAT-000', '@FAC-001'];

function startWorker() {
  return new Promise<{ exitCode: number; output: string }>((resolve, reject) => {
    execFile(backendPython, ['-B', '-m', 'e2e.support.observe_worker'], {
      cwd: workspace,
      env: { PATH: process.env.PATH },
      timeout: 10_000,
    }, (error, stdout, stderr) => {
      if (error && typeof error.code !== 'number') {
        reject(error);
        return;
      }
      resolve({ exitCode: error?.code ?? 0, output: `${stdout}${stderr}` });
    });
  });
}

test('The local API reports that it is healthy', { tag }, async ({ request }) => {
  const health = environment.apiHealth;
  let response: APIResponse;

  await test.step('Given the local scheduling API is running in the synthetic-only preview', async () => {
    expect(environment.dataMode).toBe('synthetic-only');
    await expect.poll(apiIsListening).toBe(true);
  });
  await test.step('When I request its health status', async () => {
    response = await request.fetch(`${apiURL}${health.path}`, { method: health.method, maxRedirects: 0 });
  });
  await test.step('Then the API reports that it is healthy', async () => {
    expect(response.status()).toBe(health.expectedStatus);
    expect(await response.json()).toMatchObject(health.expectedBody);
  });
  await test.step('And the response contains only the health status, with no patient or service configuration details', async () => {
    expect(await response.json()).toStrictEqual(health.expectedBody);
  });
});

test('The scheduling worker starts without the API', { tag }, async () => {
  let stoppedApi = false;
  let worker: Awaited<ReturnType<typeof startWorker>>;

  try {
    await test.step('Given the local scheduling API is stopped and no external services or real patient data are configured', async () => {
      expect(environment.dataMode).toBe('synthetic-only');
      expect(environment.requiresCredentials).toBe(false);
      expect(environment.requiresDatabase).toBe(false);
      expect(environment.requiresExternalServices).toBe(false);
      expect(environment.worker.requiresApi).toBe(false);
      setApiRunning(false);
      stoppedApi = true;
      await expect.poll(apiIsListening).toBe(false);
    });
    await test.step('When I start the synthetic preview worker as a separate process', async () => {
      worker = await startWorker();
    });
    await test.step('Then the worker reports that it started and exits successfully', async () => {
      expect(worker.output).toContain(environment.worker.expectedStartupMessage);
      expect(worker.exitCode, worker.output).toBe(environment.worker.expectedExitCode);
    });
    await test.step('And no jobs are run and no external services are contacted', async () => {
      expect(worker.output).not.toContain('Worker attempted network access:');
      expect(worker.output.split(/\r?\n/).map((line) => line.replace(/^INFO:[^:]+:/, '')))
        .toContain(environment.worker.expectedStartupMessage);
      await expect.poll(apiIsListening).toBe(false);
    });
  } finally {
    if (stoppedApi) {
      setApiRunning(true);
      await expect.poll(apiIsListening).toBe(true);
    }
  }
});
