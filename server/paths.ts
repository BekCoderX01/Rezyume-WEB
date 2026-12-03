import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface ResolvedPaths {
  projectRoot: string;
  privateAssetsDir: string;
  clientDistDir: string;
}

export function findProjectRoot(startDir: string): string {
  let currentDir = path.resolve(startDir);
  for (let depth = 0; depth < 6; depth += 1) {
    if (fs.existsSync(path.join(currentDir, 'package.json'))) {
      return currentDir;
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      break;
    }
    currentDir = parentDir;
  }
  return process.cwd();
}

export function resolveAppPaths(options?: {
  privateAssetsDir?: string;
  clientDistDir?: string;
}): ResolvedPaths {
  const currentDir =
    typeof import.meta.dirname === 'string'
      ? import.meta.dirname
      : path.dirname(fileURLToPath(import.meta.url));
  const projectRoot = findProjectRoot(currentDir);

  const privateAssetsDir =
    options?.privateAssetsDir ??
    (process.env.PRIVATE_ASSETS_DIR?.trim() || path.join(projectRoot, 'server', 'private_assets'));

  const clientDistDir =
    options?.clientDistDir ?? path.join(projectRoot, 'dist', 'client');

  return {
    projectRoot,
    privateAssetsDir,
    clientDistDir,
  };
}
