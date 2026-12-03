import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import type { AuthConfig } from './auth.ts';
import { resolveAppPaths } from './paths.ts';
import { createAuthRoutes } from './routes/authRoutes.ts';
import { createContactRoutes, type ContactConfig } from './routes/contactRoutes.ts';
import { createDocumentRoutes } from './routes/documentRoutes.ts';

export interface AppConfig extends AuthConfig, ContactConfig {
  privateAssetsDir?: string;
  clientDistDir?: string;
}

function normalizeDecodedPath(reqPath: string): string | null {
  try {
    const decoded = decodeURIComponent(reqPath);
    if (decoded.includes('\0')) {
      return null;
    }
    return path.posix.normalize(decoded.replace(/\\/g, '/'));
  } catch {
    return null;
  }
}

export function createApp(config: AppConfig = {}): Express {
  const { privateAssetsDir, clientDistDir } = resolveAppPaths({
    privateAssetsDir: config.privateAssetsDir,
    clientDistDir: config.clientDistDir,
  });

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use('/api/auth', createAuthRoutes(config));
  app.use('/api/contact', createContactRoutes(config));
  app.use('/api/documents', createDocumentRoutes({ ...config, privateAssetsDir }));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Decode-normalized security & scope exclusion guards BEFORE static & SPA fallback
  app.use((req, res, next) => {
    const clean = normalizeDecodedPath(req.path);
    if (clean === null) {
      res.status(400).json({ error: 'Invalid path' });
      return;
    }

    if (/\.pdf(\/|$)/i.test(clean)) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    if (/^\/fr3-duo-control(\/|$)/i.test(clean)) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    if (/^\/(private_assets|server)(\/|$)/i.test(clean)) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    next();
  });

  const indexHtmlPath = path.join(clientDistDir, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(clientDistDir, { dotfiles: 'ignore', index: 'index.html' }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }

      const clean = normalizeDecodedPath(req.path);
      if (clean === null) {
        res.status(400).json({ error: 'Invalid path' });
        return;
      }

      const lower = clean.toLowerCase();
      if (lower.startsWith('/assets/') || lower.startsWith('/images/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }

      res.sendFile(indexHtmlPath);
    });
  }

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const errObj =
      typeof err === 'object' && err !== null
        ? (err as { status?: unknown; statusCode?: unknown })
        : null;
    const rawStatus =
      typeof errObj?.status === 'number' ? errObj.status : errObj?.statusCode;
    const status =
      typeof rawStatus === 'number' &&
      Number.isInteger(rawStatus) &&
      rawStatus >= 400 &&
      rawStatus < 500
        ? rawStatus
        : 500;
    const error =
      status === 413
        ? 'Payload too large'
        : status === 400
          ? 'Invalid request payload'
          : status < 500
            ? 'Invalid request'
            : 'Internal server error';
    res.status(status).json({ error });
  });

  return app;
}
