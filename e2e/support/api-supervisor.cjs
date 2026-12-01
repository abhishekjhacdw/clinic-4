const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');

let api;
let shouldRun = true;
let stopping = false;

function startApi() {
  api = spawn('e2e/.tmp/backend-venv/bin/python', [
    '-m', 'uvicorn', 'backend.api.main:app', '--host', '127.0.0.1', '--port', '8000',
  ], { env: { ...process.env, CLINIC_DOCS_ENABLED: 'false', PYTHONDONTWRITEBYTECODE: '1' }, stdio: 'inherit' });

  api.once('error', (error) => {
    console.error(error);
    process.exit(1);
  });
  api.once('exit', (code) => {
    api = undefined;
    if (!stopping) process.exit(code || 1);
    stopping = false;
    if (shouldRun) startApi();
  });
}

process.on('SIGUSR1', () => {
  shouldRun = false;
  if (api && !stopping) {
    stopping = true;
    api.kill('SIGTERM');
  }
});
process.on('SIGUSR2', () => {
  shouldRun = true;
  if (!api) startApi();
});

writeFileSync('e2e/.tmp/api-supervisor.pid', String(process.pid));
setInterval(() => undefined, 60_000);
startApi();
