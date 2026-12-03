import { createApp } from './app.ts';

try {
  process.loadEnvFile();
} catch {
  // .env is optional
}

function resolvePort(argv: string[]): number {
  const portFlagIndex = argv.indexOf('--port');
  if (portFlagIndex !== -1 && argv[portFlagIndex + 1]) {
    const parsed = Number(argv[portFlagIndex + 1]);
    if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) {
      return parsed;
    }
  }
  const envPort = Number(process.env.PORT);
  if (Number.isInteger(envPort) && envPort > 0 && envPort <= 65535) {
    return envPort;
  }
  return 3000;
}

const port = resolvePort(process.argv.slice(2));
const app = createApp();

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
