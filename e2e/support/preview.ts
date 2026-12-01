import { readFileSync } from 'node:fs';
import { createConnection } from 'node:net';
import { resolve } from 'node:path';

export const e2eRoot = resolve(__dirname, '..');
export const workspace = resolve(e2eRoot, '..');
export const apiURL = 'http://127.0.0.1:8000';
export const frontendURL = 'http://127.0.0.1:4173';
export const backendPython = resolve(e2eRoot, '.tmp/backend-venv/bin/python');

export function setApiRunning(running: boolean) {
  const pid = Number(readFileSync(resolve(e2eRoot, '.tmp/api-supervisor.pid'), 'utf8'));
  process.kill(pid, running ? 'SIGUSR2' : 'SIGUSR1');
}

export function apiIsListening(): Promise<boolean> {
  const { hostname, port } = new URL(apiURL);
  return new Promise((resolveListening, reject) => {
    const socket = createConnection({ host: hostname, port: Number(port) });
    socket.once('connect', () => {
      socket.destroy();
      resolveListening(true);
    });
    socket.once('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'ECONNREFUSED') resolveListening(false);
      else reject(error);
    });
  });
}
